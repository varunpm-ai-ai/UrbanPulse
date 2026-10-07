/**
 * UrbanPulse MongoDB Initialisation Script
 * Automated setup of database, collections, and compound indexes for multi-tenant isolation.
 */

db = db.getSiblingDB('urbanpulse');

// Create collections
db.createCollection('tenants');
db.createCollection('users');
db.createCollection('routes');
db.createCollection('saved_routes');
db.createCollection('traffic_cache');
db.createCollection('sessions');
db.createCollection('notifications');
db.createCollection('audit_logs');

// Multi-tenant Compound Indexes
db.tenants.createIndex({ tenantId: 1 }, { unique: true });
db.users.createIndex({ tenantId: 1, email: 1 }, { unique: true });
db.users.createIndex({ tenantId: 1, role: 1 });

db.routes.createIndex({ tenantId: 1, userId: 1 });
db.routes.createIndex({ tenantId: 1, createdAt: -1 });

db.saved_routes.createIndex({ tenantId: 1, userId: 1, routeId: 1 }, { unique: true });
db.traffic_cache.createIndex({ roadId: 1 }, { unique: true });
db.sessions.createIndex({ userId: 1 });
db.audit_logs.createIndex({ tenantId: 1, timestamp: -1 });

// Default Multi-Tenant Seed
db.tenants.insertOne({
  tenantId: 'bmsce',
  name: 'BMS College of Engineering',
  logo: '/logos/bmsce.png',
  theme: 'emerald',
  status: 'active',
  createdAt: new Date(),
  updatedAt: new Date()
});

print('UrbanPulse MongoDB initialized successfully with multi-tenant collections and indexes.');
