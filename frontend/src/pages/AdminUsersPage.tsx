import * as React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { RootState } from '@/store/store';
import {
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} from '@/store/apiSlice';
import { Role } from '@/types';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import {
  Users,
  Shield,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserCheck,
  UserX,
  Filter,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';

export const AdminUsersPage: React.FC = () => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { data: users, isLoading, error, refetch } = useGetAdminUsersQuery();
  const [updateUserRole, { isLoading: isUpdating }] = useUpdateUserRoleMutation();
  const [updateUserStatus, { isLoading: isUpdatingStatus }] = useUpdateUserStatusMutation();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState<string>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'ACTIVE' | 'DEACTIVATED'>('ALL');
  const [statusModalTarget, setStatusModalTarget] = React.useState<{
    id: number;
    fullName: string;
    email: string;
    currentActive: boolean;
  } | null>(null);

  // Enforce ADMIN role access
  if (!isAuthenticated || user?.role !== 'ROLE_ADMIN') {
    return <Navigate to="/login" replace />;
  }

  const handleRoleChange = async (userId: number, newRole: Role) => {
    try {
      await updateUserRole({ id: userId, role: newRole }).unwrap();
      toast.success(`User role successfully updated to ${newRole.replace('ROLE_', '')}!`);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to update user role.';
      toast.error(errorMsg);
    }
  };

  const handleToggleStatus = async (userId: number, currentActive: boolean) => {
    try {
      await updateUserStatus({ id: userId, active: !currentActive }).unwrap();
      toast.success(
        !currentActive
          ? 'User account activated successfully!'
          : 'User account deactivated. User will no longer be able to log in.'
      );
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to update user status.';
      toast.error(errorMsg);
    }
  };

  const filteredUsers = React.useMemo(() => {
    if (!users) return [];
    return users.filter((u) => {
      const matchesSearch =
        u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && u.active !== false) ||
        (statusFilter === 'DEACTIVATED' && u.active === false);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case 'ROLE_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-950/80 text-purple-200 border border-purple-500/40">
            <Shield className="h-3 w-3 text-purple-400" /> Admin
          </span>
        );
      case 'ROLE_EDITOR':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-950/80 text-blue-200 border border-blue-500/40">
            <UserCheck className="h-3 w-3 text-blue-400" /> Editor
          </span>
        );
      case 'ROLE_REPORTER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-200 border border-amber-500/40">
            <Users className="h-3 w-3 text-amber-400" /> Reporter
          </span>
        );
      case 'ROLE_USER':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-slate-300 border border-white/15">
            User (Reader)
          </span>
        );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-500/40 text-purple-400">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">
                Admin Console: User Management
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage registered journalists, editors, localities, and access permissions.
              </p>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="self-start md:self-auto text-xs bg-white/5 hover:bg-white/10 border-white/15 text-slate-200 gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Refresh List</span>
        </Button>
      </div>

      {/* Main Content Card */}
      <Card className="rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden">
        <CardHeader className="pb-4 border-b border-white/10">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search by full name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs bg-slate-900/80 border-white/15 text-white placeholder-slate-400 rounded-lg"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Role Filter Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
                <Filter className="h-3.5 w-3.5 text-slate-400 mr-1" />
                {[
                  { label: 'All Users', value: 'ALL' },
                  { label: 'Readers', value: 'ROLE_USER' },
                  { label: 'Reporters', value: 'ROLE_REPORTER' },
                  { label: 'Editors', value: 'ROLE_EDITOR' },
                  { label: 'Admins', value: 'ROLE_ADMIN' },
                ].map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setRoleFilter(tab.value)}
                    className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap font-medium text-xs ${
                      roleFilter === tab.value
                        ? 'bg-red-600 text-white font-bold shadow-sm'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-1 border-l border-white/15 pl-2">
                {[
                  { label: 'All', value: 'ALL' },
                  { label: 'Active', value: 'ACTIVE' },
                  { label: 'Deactivated', value: 'DEACTIVATED' },
                ].map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value as 'ALL' | 'ACTIVE' | 'DEACTIVATED')}
                    className={`px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap font-medium ${
                      statusFilter === tab.value
                        ? 'bg-slate-700 text-white font-bold'
                        : 'text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
              <p className="text-sm text-slate-400 font-medium">Loading registered users...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-red-400 gap-2">
              <AlertCircle className="h-8 w-8" />
              <p className="text-sm font-semibold">Failed to load users.</p>
              <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2 text-xs border-white/15 text-white">
                Retry
              </Button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <Users className="h-10 w-10 mx-auto text-slate-600 mb-2" />
              <p className="text-sm font-medium">No users match your criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 text-slate-300 font-bold border-b border-white/10 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Locality</th>
                    <th className="py-3 px-4">Current Role</th>
                    <th className="py-3 px-4">Change Role</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4 text-center">Action</th>
                    <th className="py-3 px-4 text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-bold text-white">
                        {u.fullName}
                      </td>
                      <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">
                        {u.email}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {u.assignedLocalityName || <span className="text-slate-500 italic">None</span>}
                      </td>
                      <td className="py-3 px-4">
                        {getRoleBadge(u.role)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={isUpdating || u.id === user?.id}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="h-8 text-xs rounded-lg border border-white/15 bg-slate-900 px-2 py-1 font-medium text-slate-200 hover:border-white/30 focus:outline-none focus:ring-1 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          title={u.id === user?.id ? "You cannot modify your own administrative role." : "Change user role"}
                        >
                          <option value="ROLE_USER">Normal User (Reader)</option>
                          <option value="ROLE_REPORTER">Reporter</option>
                          <option value="ROLE_EDITOR">Editor</option>
                          <option value="ROLE_ADMIN">Admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        {u.active !== false ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-950/60 text-red-300 border border-red-500/40">
                            <UserX className="h-3 w-3" /> Deactivated
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {u.active !== false ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isUpdatingStatus || u.id === user?.id}
                            onClick={() =>
                              setStatusModalTarget({
                                id: u.id,
                                fullName: u.fullName,
                                email: u.email,
                                currentActive: true,
                              })
                            }
                            className="h-7 text-xs border-red-500/40 text-red-300 bg-red-950/40 hover:bg-red-900/60 hover:text-white gap-1"
                            title={u.id === user?.id ? "You cannot deactivate your own account" : "Deactivate account"}
                          >
                            <UserX className="h-3.5 w-3.5" />
                            Deactivate
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isUpdatingStatus}
                            onClick={() =>
                              setStatusModalTarget({
                                id: u.id,
                                fullName: u.fullName,
                                email: u.email,
                                currentActive: false,
                              })
                            }
                            className="h-7 text-xs border-emerald-500/40 text-emerald-300 bg-emerald-950/40 hover:bg-emerald-900/60 hover:text-white gap-1"
                            title="Activate account"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            Activate
                          </Button>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-400 text-[11px]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Modal: User Status Change */}
      <ConfirmModal
        isOpen={Boolean(statusModalTarget)}
        onClose={() => setStatusModalTarget(null)}
        onConfirm={async () => {
          if (!statusModalTarget) return;
          await handleToggleStatus(statusModalTarget.id, statusModalTarget.currentActive);
          setStatusModalTarget(null);
        }}
        isLoading={isUpdatingStatus}
        title={statusModalTarget?.currentActive ? 'Deactivate User Account' : 'Activate User Account'}
        description={
          statusModalTarget?.currentActive ? (
            <div className="space-y-1.5">
              <p>
                Are you sure you want to deactivate the account of <strong className="text-white">{statusModalTarget.fullName}</strong> ({statusModalTarget.email})?
              </p>
              <p className="text-red-400 text-[11px]">
                This user will be immediately logged out and unable to access editorial or reporter dashboards.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p>
                Restore full access for <strong className="text-white">{statusModalTarget?.fullName}</strong> ({statusModalTarget?.email})?
              </p>
              <p className="text-emerald-400 text-[11px]">
                The user will be able to log in and resume their role.
              </p>
            </div>
          )
        }
        confirmText={statusModalTarget?.currentActive ? 'Deactivate Account' : 'Activate Account'}
        cancelText="Cancel"
        variant={statusModalTarget?.currentActive ? 'danger' : 'success'}
        icon={statusModalTarget?.currentActive ? 'warning' : 'check'}
      />
    </div>
  );
};
