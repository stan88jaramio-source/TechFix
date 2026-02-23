# TechFix Pro - Product Requirements Document

## Original Problem Statement
App para taller de reparación de celulares. Sistema complejo y útil que controle la entrada de teléfonos, clientes, estados de reparación, con botón de WhatsApp, muy interactiva y llamativa.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI + Framer Motion
- **Backend**: FastAPI + Motor (MongoDB async driver)
- **Database**: MongoDB
- **Authentication**: JWT with bcrypt password hashing

## User Personas
1. **Técnico de Taller**: Usuario principal que registra reparaciones y actualiza estados
2. **Dueño/Admin**: Supervisa estadísticas y gestiona clientes

## Core Requirements (Static)
- ✅ Registro y autenticación de usuarios
- ✅ CRUD de clientes (nombre, teléfono, email, dirección)
- ✅ CRUD de órdenes de reparación
- ✅ Flujo de estados: Recibido → Diagnóstico → Reparando → Listo → Entregado
- ✅ Botón WhatsApp para notificar clientes
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Generación de tickets PDF estilo térmico
- ✅ Búsqueda y filtrado de reparaciones por estado
- ✅ Historial de reparaciones por cliente

## What's Been Implemented (Jan 2026)
- [x] Full authentication system (register/login/logout)
- [x] Dashboard with 4 stat cards + status distribution + recent repairs
- [x] Clients management with CRUD operations
- [x] Client detail page with repair history
- [x] Repairs management with full CRUD
- [x] Status workflow with visual timeline
- [x] WhatsApp integration (floating button + per-repair notifications)
- [x] PDF ticket generation (thermal receipt style)
- [x] Dark cyberpunk theme with glassmorphism effects
- [x] Responsive design for mobile/tablet
- [x] Search and filter functionality

## Prioritized Backlog

### P0 (Critical) - None remaining

### P1 (High Priority)
- [ ] Optimize N+1 query in clients endpoint with MongoDB aggregation
- [ ] Add image attachments for device photos
- [ ] Inventory management for spare parts

### P2 (Medium Priority)
- [ ] Multi-user roles (admin vs technician)
- [ ] Automated WhatsApp notifications via API
- [ ] Reports and analytics (weekly/monthly)
- [ ] Print label functionality

### P3 (Nice to have)
- [ ] Customer portal for status tracking
- [ ] SMS notifications
- [ ] Calendar view for deliveries
- [ ] Export data to Excel

## Next Action Items
1. Consider adding device photo uploads
2. Implement spare parts inventory if needed
3. Add automated WhatsApp notifications (requires WhatsApp Business API)
