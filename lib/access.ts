// Temporary compatibility facade; domain logic lives in domains/shared.
export {
  getUser,
  getRole,
  isAdminUser,
  isTeacherUser,
  isStaffUser,
  isAdmin,
  isStaff,
  isAuthenticated,
  adminOrTeacherOwned,
  type AppRole,
  type AppUser,
} from '@@/domains/shared/authorization/access-policies'

export { relId } from '@@/domains/shared/kernel/relation-id'
