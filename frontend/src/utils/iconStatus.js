// Statuses an owner may still edit or delete from the website. The backend's own
// cutoff is approval (core/permissions.py LOCKED_TO_MODERATORS), so anything listed
// here is also allowed there; this list only decides what the UI offers.
export const OWNER_EDITABLE = ['draft', 'pending', 'changes_requested']
