from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'techfix-pro-secret-key-2024')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

app = FastAPI(title="TechFix Pro API")
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    role: str = "technician"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class ClientCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    address: Optional[str] = None

class ClientUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None

class Client(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: Optional[str] = None
    address: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    total_repairs: int = 0

class RepairOrderCreate(BaseModel):
    client_id: str
    device_brand: str
    device_model: str
    imei: Optional[str] = None
    issue_description: str
    estimated_cost: Optional[float] = None
    estimated_completion: Optional[str] = None
    accessories: Optional[str] = None

class RepairOrderUpdate(BaseModel):
    device_brand: Optional[str] = None
    device_model: Optional[str] = None
    imei: Optional[str] = None
    issue_description: Optional[str] = None
    estimated_cost: Optional[float] = None
    final_cost: Optional[float] = None
    technician_notes: Optional[str] = None
    estimated_completion: Optional[str] = None
    accessories: Optional[str] = None

class StatusUpdate(BaseModel):
    status: str

class RepairOrder(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_number: str = Field(default_factory=lambda: f"TF-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:4].upper()}")
    client_id: str
    client_name: Optional[str] = None
    client_phone: Optional[str] = None
    device_brand: str
    device_model: str
    imei: Optional[str] = None
    issue_description: str
    status: str = "recibido"
    estimated_cost: Optional[float] = None
    final_cost: Optional[float] = None
    technician_notes: Optional[str] = None
    accessories: Optional[str] = None
    estimated_completion: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

VALID_STATUSES = ["recibido", "diagnostico", "reparando", "listo", "entregado"]

# ==================== AUTH HELPERS ====================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar las credenciales",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user_doc = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if user_doc is None:
        raise credentials_exception
    
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    
    user = User(email=user_data.email, name=user_data.name)
    user_dict = user.model_dump()
    user_dict['password_hash'] = get_password_hash(user_data.password)
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    access_token = create_access_token(data={"sub": user.id})
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(login_data: UserLogin):
    user_doc = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user_doc or not verify_password(login_data.password, user_doc.get('password_hash', '')):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user_doc.pop('password_hash', None)
    user = User(**user_doc)
    
    access_token = create_access_token(data={"sub": user.id})
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ==================== CLIENT ROUTES ====================

@api_router.post("/clients", response_model=Client)
async def create_client(client_data: ClientCreate, current_user: User = Depends(get_current_user)):
    client = Client(**client_data.model_dump())
    client_dict = client.model_dump()
    client_dict['created_at'] = client_dict['created_at'].isoformat()
    
    await db.clients.insert_one(client_dict)
    return client

@api_router.get("/clients", response_model=List[Client])
async def get_clients(search: Optional[str] = None, current_user: User = Depends(get_current_user)):
    query = {}
    if search:
        query = {"$or": [
            {"name": {"$regex": search, "$options": "i"}},
            {"phone": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]}
    
    clients = await db.clients.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    
    for client in clients:
        if isinstance(client.get('created_at'), str):
            client['created_at'] = datetime.fromisoformat(client['created_at'])
        repair_count = await db.repairs.count_documents({"client_id": client['id']})
        client['total_repairs'] = repair_count
    
    return clients

@api_router.get("/clients/{client_id}", response_model=Client)
async def get_client(client_id: str, current_user: User = Depends(get_current_user)):
    client = await db.clients.find_one({"id": client_id}, {"_id": 0})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    if isinstance(client.get('created_at'), str):
        client['created_at'] = datetime.fromisoformat(client['created_at'])
    
    repair_count = await db.repairs.count_documents({"client_id": client_id})
    client['total_repairs'] = repair_count
    
    return Client(**client)

@api_router.put("/clients/{client_id}", response_model=Client)
async def update_client(client_id: str, client_data: ClientUpdate, current_user: User = Depends(get_current_user)):
    update_dict = {k: v for k, v in client_data.model_dump().items() if v is not None}
    if not update_dict:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    result = await db.clients.update_one({"id": client_id}, {"$set": update_dict})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    return await get_client(client_id, current_user)

@api_router.delete("/clients/{client_id}")
async def delete_client(client_id: str, current_user: User = Depends(get_current_user)):
    result = await db.clients.delete_one({"id": client_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return {"message": "Cliente eliminado exitosamente"}

# ==================== REPAIR ROUTES ====================

@api_router.post("/repairs", response_model=RepairOrder)
async def create_repair(repair_data: RepairOrderCreate, current_user: User = Depends(get_current_user)):
    client = await db.clients.find_one({"id": repair_data.client_id}, {"_id": 0})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    
    repair = RepairOrder(**repair_data.model_dump())
    repair.client_name = client['name']
    repair.client_phone = client['phone']
    
    repair_dict = repair.model_dump()
    repair_dict['created_at'] = repair_dict['created_at'].isoformat()
    repair_dict['updated_at'] = repair_dict['updated_at'].isoformat()
    
    await db.repairs.insert_one(repair_dict)
    return repair

@api_router.get("/repairs", response_model=List[RepairOrder])
async def get_repairs(
    status: Optional[str] = None,
    search: Optional[str] = None,
    client_id: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    query = {}
    if status and status != "todos":
        query["status"] = status
    if client_id:
        query["client_id"] = client_id
    if search:
        query["$or"] = [
            {"order_number": {"$regex": search, "$options": "i"}},
            {"client_name": {"$regex": search, "$options": "i"}},
            {"device_brand": {"$regex": search, "$options": "i"}},
            {"device_model": {"$regex": search, "$options": "i"}}
        ]
    
    repairs = await db.repairs.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    
    for repair in repairs:
        if isinstance(repair.get('created_at'), str):
            repair['created_at'] = datetime.fromisoformat(repair['created_at'])
        if isinstance(repair.get('updated_at'), str):
            repair['updated_at'] = datetime.fromisoformat(repair['updated_at'])
    
    return repairs

@api_router.get("/repairs/{repair_id}", response_model=RepairOrder)
async def get_repair(repair_id: str, current_user: User = Depends(get_current_user)):
    repair = await db.repairs.find_one({"id": repair_id}, {"_id": 0})
    if not repair:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    
    if isinstance(repair.get('created_at'), str):
        repair['created_at'] = datetime.fromisoformat(repair['created_at'])
    if isinstance(repair.get('updated_at'), str):
        repair['updated_at'] = datetime.fromisoformat(repair['updated_at'])
    
    return RepairOrder(**repair)

@api_router.put("/repairs/{repair_id}", response_model=RepairOrder)
async def update_repair(repair_id: str, repair_data: RepairOrderUpdate, current_user: User = Depends(get_current_user)):
    update_dict = {k: v for k, v in repair_data.model_dump().items() if v is not None}
    if not update_dict:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    result = await db.repairs.update_one({"id": repair_id}, {"$set": update_dict})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    
    return await get_repair(repair_id, current_user)

@api_router.patch("/repairs/{repair_id}/status", response_model=RepairOrder)
async def update_repair_status(repair_id: str, status_data: StatusUpdate, current_user: User = Depends(get_current_user)):
    if status_data.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Estado inválido. Estados válidos: {VALID_STATUSES}")
    
    result = await db.repairs.update_one(
        {"id": repair_id},
        {"$set": {"status": status_data.status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    
    return await get_repair(repair_id, current_user)

@api_router.delete("/repairs/{repair_id}")
async def delete_repair(repair_id: str, current_user: User = Depends(get_current_user)):
    result = await db.repairs.delete_one({"id": repair_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    return {"message": "Orden eliminada exitosamente"}

# ==================== DASHBOARD ROUTES ====================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_start_str = today_start.isoformat()
    
    total_repairs = await db.repairs.count_documents({})
    total_clients = await db.clients.count_documents({})
    
    pending_repairs = await db.repairs.count_documents({"status": {"$nin": ["entregado"]}})
    completed_today = await db.repairs.count_documents({
        "status": "entregado",
        "updated_at": {"$gte": today_start_str}
    })
    
    status_counts = {}
    for s in VALID_STATUSES:
        status_counts[s] = await db.repairs.count_documents({"status": s})
    
    recent_repairs = await db.repairs.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    for repair in recent_repairs:
        if isinstance(repair.get('created_at'), str):
            repair['created_at'] = datetime.fromisoformat(repair['created_at'])
        if isinstance(repair.get('updated_at'), str):
            repair['updated_at'] = datetime.fromisoformat(repair['updated_at'])
    
    revenue_pipeline = [
        {"$match": {"status": "entregado", "final_cost": {"$exists": True, "$ne": None}}},
        {"$group": {"_id": None, "total": {"$sum": "$final_cost"}}}
    ]
    revenue_result = await db.repairs.aggregate(revenue_pipeline).to_list(1)
    total_revenue = revenue_result[0]['total'] if revenue_result else 0
    
    return {
        "total_repairs": total_repairs,
        "total_clients": total_clients,
        "pending_repairs": pending_repairs,
        "completed_today": completed_today,
        "status_counts": status_counts,
        "recent_repairs": recent_repairs,
        "total_revenue": total_revenue
    }

# ==================== ROOT ====================

@api_router.get("/")
async def root():
    return {"message": "TechFix Pro API v1.0"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
