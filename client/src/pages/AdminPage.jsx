// Barrel: keeps the `./components/Admin` import path stable (CmsApp lazy-loads
// Login + Dashboard from here). The actual code lives in ./admin/*.
export { Login } from '../components/admin/Login'
export { default as Dashboard } from '../components/admin/Dashboard'
