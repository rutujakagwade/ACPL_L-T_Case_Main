# Documentation Updates Needed for RBAC

## Status: Partially Complete

### ✅ Completed
1. **API_AUTH.md** - Updated with RBAC roles, registration endpoint, security features
2. **API_EMPLOYEES.md** - Updated with RBAC permissions (partial)
3. **RBAC_IMPLEMENTATION_SUMMARY.md** - Created comprehensive implementation summary
4. **RBAC_TESTING_PLAN.md** - Created detailed testing plan with 30+ test cases

### 🔄 In Progress
1. **API_EMPLOYEES.md** - Need to update remaining endpoints (Get All, Get By ID, Update, Delete)

### ⏳ Pending Updates

#### API Documentation Files

**1. API_EXPENSES.md**
- Add RBAC permissions section
- Update GET /api/expenses with role-based filtering:
  - Super Admin: All expenses
  - Admin: Only expenses from assigned users
  - User: Only own expenses
- Add userId query parameter documentation for filtering

**2. API_APPROVALS.md**
- Add RBAC permissions section
- Update approve/reject endpoints:
  - Super Admin: Can approve any expense
  - Admin: Can only approve expenses from assigned users
  - User: No access
- Update bulk approve with filtering behavior

**3. API_JOURNEYS.md**
- Add RBAC permissions section
- Update GET /api/journeys with role-based filtering:
  - Super Admin: All journeys
  - Admin: Only journeys from assigned users
  - User: Only own journeys
- Update GET /api/journeys/:id with access checks

**4. API_ADVANCES.md**
- Add RBAC permissions section
- Update POST /api/advances:
  - Super Admin: Can add advance to any user
  - Admin: Can only add advance to assigned users
  - User: No access
- Update GET /api/advances with role-based filtering

**5. API_DASHBOARD.md**
- Add RBAC permissions section
- Update GET /api/dashboard/admin:
  - Super Admin: System-wide statistics
  - Admin: Statistics for assigned users only
- Update GET /api/dashboard/user/:id with access checks

**6. DATABASE_SCHEMA.md**
- Update User model schema with:
  - role enum: ['superadmin', 'admin', 'user']
  - assignedTo field (ObjectId reference)
  - assignedUsers virtual field
- Add index on assignedTo

#### Core Documentation Files

**7. README.md**
- Add RBAC section under Features
- Update authentication description
- Add role hierarchy diagram
- Update setup instructions for initial Super Admin creation

**8. DEVELOPER_GUIDE.md**
- Add RBAC Implementation section
- Document middleware functions
- Add examples of role-based filtering
- Document auto-assignment logic
- Add testing RBAC section

**9. PROJECT_STRUCTURE.md**
- Update with new RBAC-related files
- Document middleware structure
- Update controller descriptions with RBAC

**10. USER_GUIDE.md**
- Add section for each role:
  - Super Admin capabilities
  - Admin capabilities and limitations
  - User capabilities
- Document user assignment workflow
- Add screenshots/examples for role-specific features

**11. ADMIN_GUIDE.md**
- Add Super Admin vs Admin distinction
- Document user assignment process
- Add examples of managing assigned users
- Document restrictions for regular admins

**12. DEPLOYMENT_GUIDE.md** (Create new)
- Initial Super Admin setup
- Environment variables for RBAC
- Database migration for existing deployments
- Seed script usage
- Security considerations

#### Progress Tracking Files

**13. checklist.md**
- Mark RBAC implementation as complete
- Update feature status
- Add RBAC testing checklist

**14. progress.md**
- Update with RBAC completion
- Document backend changes
- Note pending frontend updates

**15. PROGRESS.md**
- Same as progress.md (if different file)

---

## Quick Reference: RBAC Permissions Matrix

### Employee Management
| Action | Super Admin | Admin | User |
|--------|-------------|-------|------|
| View all employees | ✅ | ❌ (assigned only) | ❌ |
| Create user | ✅ | ✅ (auto-assigned) | ❌ |
| Create admin | ✅ | ❌ | ❌ |
| Update role | ✅ | ❌ | ❌ |
| Update assignedTo | ✅ | ❌ | ❌ |
| Delete employee | ✅ | ✅ (assigned only) | ❌ |

### Expense Management
| Action | Super Admin | Admin | User |
|--------|-------------|-------|------|
| View all expenses | ✅ | ❌ (assigned users) | ❌ (own only) |
| Approve expense | ✅ | ✅ (assigned users) | ❌ |
| Reject expense | ✅ | ✅ (assigned users) | ❌ |
| Create expense | ✅ | ✅ | ✅ (own) |

### Journey Management
| Action | Super Admin | Admin | User |
|--------|-------------|-------|------|
| View all journeys | ✅ | ❌ (assigned users) | ❌ (own only) |
| View journey details | ✅ | ✅ (assigned users) | ✅ (own) |

### Advance Management
| Action | Super Admin | Admin | User |
|--------|-------------|-------|------|
| Add advance | ✅ | ✅ (assigned users) | ❌ |
| View advances | ✅ | ✅ (assigned users) | ✅ (own) |

### Dashboard
| Action | Super Admin | Admin | User |
|--------|-------------|-------|------|
| Admin dashboard | ✅ (all data) | ✅ (assigned users) | ❌ |
| User dashboard | ✅ (any user) | ✅ (assigned users) | ✅ (own) |

---

## Documentation Templates

### RBAC Permissions Section Template
```markdown
### RBAC Permissions

#### Super Admin
- ✅ [Permission 1]
- ✅ [Permission 2]

#### Admin
- ✅ [Permission 1]
- ❌ [Restriction 1]

#### User
- ✅ [Permission 1]
- ❌ [Restriction 1]
```

### Endpoint Access Level Template
```markdown
**Access Level:** [Super Admin only | Admin or Super Admin | All authenticated users]

**RBAC Rules:**
- **Super Admin:** [Behavior]
- **Admin:** [Behavior and restrictions]
- **User:** [Behavior and restrictions]
```

---

## Priority Order

1. **HIGH:** API documentation (API_*.md files) - Developers need this immediately
2. **MEDIUM:** Core documentation (README, DEVELOPER_GUIDE) - Important for onboarding
3. **MEDIUM:** User guides (USER_GUIDE, ADMIN_GUIDE) - Important for end users
4. **LOW:** Progress tracking (checklist, progress) - Internal tracking

---

**Last Updated:** 2025-11-24  
**Status:** 4/15 files complete (27%)

