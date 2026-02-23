#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class TechFixAPITester:
    def __init__(self, base_url="https://phone-clinic-sys.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_client_id = None
        self.created_repair_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ FAILED - Exception: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_register_user(self, name, email, password):
        """Test user registration"""
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={"name": name, "email": email, "password": password}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_login_user(self, email, password):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_get_me(self):
        """Test get current user"""
        return self.run_test("Get Current User", "GET", "auth/me", 200)

    def test_create_client(self, name, phone, email=None):
        """Test create client"""
        data = {"name": name, "phone": phone}
        if email:
            data["email"] = email
            
        success, response = self.run_test(
            "Create Client",
            "POST",
            "clients",
            200,
            data=data
        )
        if success and 'id' in response:
            self.created_client_id = response['id']
            print(f"   Client created with ID: {self.created_client_id}")
            return True
        return False

    def test_get_clients(self):
        """Test get all clients"""
        return self.run_test("Get Clients", "GET", "clients", 200)

    def test_get_client_by_id(self, client_id):
        """Test get client by ID"""
        return self.run_test("Get Client by ID", "GET", f"clients/{client_id}", 200)

    def test_search_clients(self):
        """Test search clients"""
        return self.run_test("Search Clients", "GET", "clients?search=test", 200)

    def test_create_repair(self, client_id):
        """Test create repair order"""
        data = {
            "client_id": client_id,
            "device_brand": "Samsung",
            "device_model": "Galaxy S23",
            "imei": "123456789012345",
            "issue_description": "Pantalla rota y no responde al tacto",
            "estimated_cost": 150.00,
            "accessories": "Cargador, funda protectora"
        }
        
        success, response = self.run_test(
            "Create Repair Order",
            "POST",
            "repairs",
            200,
            data=data
        )
        if success and 'id' in response:
            self.created_repair_id = response['id']
            print(f"   Repair created with ID: {self.created_repair_id}")
            print(f"   Order number: {response.get('order_number')}")
            return True
        return False

    def test_get_repairs(self):
        """Test get all repairs"""
        return self.run_test("Get Repairs", "GET", "repairs", 200)

    def test_get_repair_by_id(self, repair_id):
        """Test get repair by ID"""
        return self.run_test("Get Repair by ID", "GET", f"repairs/{repair_id}", 200)

    def test_update_repair_status(self, repair_id):
        """Test update repair status"""
        statuses = ["diagnostico", "reparando", "listo"]
        for status in statuses:
            success, _ = self.run_test(
                f"Update Status to {status}",
                "PATCH",
                f"repairs/{repair_id}/status",
                200,
                data={"status": status}
            )
            if not success:
                return False
        return True

    def test_update_repair(self, repair_id):
        """Test update repair details"""
        data = {
            "technician_notes": "Reemplazo de pantalla completado. Testeo funcional OK.",
            "final_cost": 140.00
        }
        return self.run_test(
            "Update Repair Details",
            "PUT",
            f"repairs/{repair_id}",
            200,
            data=data
        )

    def test_filter_repairs_by_status(self):
        """Test filter repairs by status"""
        return self.run_test("Filter Repairs by Status", "GET", "repairs?status=listo", 200)

    def test_search_repairs(self):
        """Test search repairs"""
        return self.run_test("Search Repairs", "GET", "repairs?search=Samsung", 200)

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        return self.run_test("Dashboard Stats", "GET", "dashboard/stats", 200)

    def test_invalid_status_update(self, repair_id):
        """Test invalid status update"""
        return self.run_test(
            "Invalid Status Update",
            "PATCH",
            f"repairs/{repair_id}/status",
            400,
            data={"status": "invalid_status"}
        )

    def test_unauthorized_access(self):
        """Test unauthorized access"""
        old_token = self.token
        self.token = None
        success, _ = self.run_test("Unauthorized Access", "GET", "clients", 401)
        self.token = old_token
        return success

def main():
    print("🚀 Starting TechFix Pro API Tests")
    print("=" * 50)
    
    tester = TechFixAPITester()
    
    # Generate unique test data
    timestamp = datetime.now().strftime("%H%M%S")
    test_email = f"test_user_{timestamp}@example.com"
    test_password = "TestPass123!"
    test_name = f"Usuario Test {timestamp}"
    
    print(f"\n📋 Test Data:")
    print(f"   Email: {test_email}")
    print(f"   Name: {test_name}")
    
    # Test sequence
    test_results = []
    
    # 1. Test API Root
    success = tester.test_root_endpoint()
    test_results.append(("Root API", success))
    
    # 2. Test Registration
    success = tester.test_register_user(test_name, test_email, test_password)
    test_results.append(("User Registration", success))
    if not success:
        print("❌ Registration failed, stopping tests")
        return 1
    
    # 3. Test Auth endpoints
    success = tester.test_get_me()
    test_results.append(("Get Current User", success))
    
    # 4. Test Login (clear token first)
    tester.token = None
    success = tester.test_login_user(test_email, test_password)
    test_results.append(("User Login", success))
    if not success:
        print("❌ Login failed, stopping tests")
        return 1
    
    # 5. Test Client Management
    client_name = f"Cliente Test {timestamp}"
    client_phone = f"555-0{timestamp[-3:]}"
    client_email = f"cliente_{timestamp}@example.com"
    
    success = tester.test_create_client(client_name, client_phone, client_email)
    test_results.append(("Create Client", success))
    if not success or not tester.created_client_id:
        print("❌ Client creation failed, stopping repair tests")
        return 1
    
    success = tester.test_get_clients()
    test_results.append(("Get All Clients", success))
    
    success = tester.test_get_client_by_id(tester.created_client_id)
    test_results.append(("Get Client by ID", success))
    
    success = tester.test_search_clients()
    test_results.append(("Search Clients", success))
    
    # 6. Test Repair Management
    success = tester.test_create_repair(tester.created_client_id)
    test_results.append(("Create Repair", success))
    if not success or not tester.created_repair_id:
        print("❌ Repair creation failed, stopping repair tests")
    else:
        success = tester.test_get_repairs()
        test_results.append(("Get All Repairs", success))
        
        success = tester.test_get_repair_by_id(tester.created_repair_id)
        test_results.append(("Get Repair by ID", success))
        
        success = tester.test_update_repair_status(tester.created_repair_id)
        test_results.append(("Update Repair Status", success))
        
        success = tester.test_update_repair(tester.created_repair_id)
        test_results.append(("Update Repair Details", success))
        
        success = tester.test_filter_repairs_by_status()
        test_results.append(("Filter Repairs by Status", success))
        
        success = tester.test_search_repairs()
        test_results.append(("Search Repairs", success))
    
    # 7. Test Dashboard
    success = tester.test_dashboard_stats()
    test_results.append(("Dashboard Stats", success))
    
    # 8. Test Error Cases
    if tester.created_repair_id:
        success = tester.test_invalid_status_update(tester.created_repair_id)
        test_results.append(("Invalid Status Update", success))
    
    success = tester.test_unauthorized_access()
    test_results.append(("Unauthorized Access", success))
    
    # Print Final Results
    print(f"\n{'='*60}")
    print("📊 FINAL TEST RESULTS")
    print(f"{'='*60}")
    print(f"Total Tests: {tester.tests_run}")
    print(f"Passed: {tester.tests_passed}")
    print(f"Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    print(f"\n📋 Detailed Results:")
    for test_name, success in test_results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"   {status} {test_name}")
    
    if tester.created_client_id:
        print(f"\n🏷️  Created Resources:")
        print(f"   Client ID: {tester.created_client_id}")
        if tester.created_repair_id:
            print(f"   Repair ID: {tester.created_repair_id}")
    
    # Return exit code
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())