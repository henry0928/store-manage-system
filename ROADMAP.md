# Development Roadmap

## Current Status: MVP v0.1 Setup Complete ✅

### Completed Infrastructure
- ✅ Monorepo structure with Turbo
- ✅ Next.js frontend scaffolding
- ✅ NestJS backend scaffolding
- ✅ Prisma database schema (P0 and P1 entities)
- ✅ Shared types package
- ✅ Authentication system (JWT + Local Strategy)
- ✅ Core API modules (Auth, Stores, Products, Orders, Dashboard)
- ✅ Demo seed data

### Current Phase: Integration & Testing

#### Week 1-2: Backend Refinement
- [ ] Complete error handling and validation
- [ ] Add request/response DTOs
- [ ] Implement pagination for list endpoints
- [ ] Add tests for core services
- [ ] Setup database migrations

#### Week 3-4: Frontend Implementation
- [ ] Implement Store Management UI
- [ ] Implement Product Management UI
- [ ] Implement Order Creation Flow
- [ ] Implement Order List and Details
- [ ] Add responsive layouts

#### Week 5-6: Dashboard Implementation
- [ ] KPI cards (Today Revenue, Orders, AOV, MTD Revenue)
- [ ] Revenue trend line chart
- [ ] Product ranking bar chart
- [ ] Payment method pie chart
- [ ] Hourly sales heatmap
- [ ] Date range selector

#### Week 7: Polish & Demo Prep
- [ ] Performance optimization
- [ ] Mobile responsiveness
- [ ] Error handling UX
- [ ] Demo data with realistic scenarios
- [ ] Documentation update

### Next Major Release: P1 Features

#### Inventory Management
- Material creation and tracking
- Purchase recording
- Usage tracking
- Low stock warnings

#### Employee Management
- Employee profiles
- Shift scheduling
- Shift calendar view
- Basic labor cost tracking

### Long-term Roadmap: P2 Features

- Customer membership system
- Coupon and discount management
- Loyalty points program
- QR code ordering integration
- LINE Bot integration
- Food delivery platform integration (Foodpanda, Uber Eats)
- AI-powered sales forecasting
- Multi-brand headquarters dashboard
- Franchise management tools
- Supplier management system
- Financial export capabilities

## Known Limitations

1. **No automatic inventory deduction** - Inventory changes are manual for MVP
2. **Single-store focus** - Multi-store management is designed but not fully tested
3. **No offline capability** - Requires internet connection
4. **Limited reporting** - Dashboard focuses on key metrics only
5. **No payment gateway integration** - Payment methods are tracked manually

## Technical Debt Tracking

- [ ] Add comprehensive error handling
- [ ] Implement API rate limiting
- [ ] Add logging infrastructure
- [ ] Setup monitoring and alerting
- [ ] Add end-to-end tests
- [ ] Optimize database queries
- [ ] Add caching strategy

## Performance Targets

- Page load: < 2s
- API response: < 500ms
- Database query: < 200ms
- Dashboard: Real-time data refresh

## Deployment Timeline

- **MVP Launch**: Week 8
- **Beta Testing**: Week 9-10
- **Production Release**: Week 11

## Success Metrics

1. System uptime: > 99.5%
2. Page load time: < 2 seconds
3. User login success: > 99%
4. Order creation success: > 99.5%
5. Dashboard data accuracy: 100%
