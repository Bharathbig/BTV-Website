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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
            <Shield className="h-3 w-3" /> Admin
          </span>
        );
      case 'ROLE_EDITOR':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            <UserCheck className="h-3 w-3" /> Editor
          </span>
        );
      case 'ROLE_REPORTER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Users className="h-3 w-3" /> Reporter
          </span>
        );
      case 'ROLE_USER':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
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
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <Shield className="h-7 w-7 text-red-600" />
            User Management & Role Assignment
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review registered members and assign Reporter, Editor, or Admin privileges.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="self-start md:self-auto text-xs"
        >
          Refresh User List
        </Button>
      </div>

      {/* Main Content */}
      <Card className="shadow-md border-gray-200">
        <CardHeader className="pb-4 border-b border-gray-100">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by full name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Role Filter Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
                <Filter className="h-3.5 w-3.5 text-gray-400 mr-1" />
                {[
                  { label: 'All Users', value: 'ALL' },
                  { label: 'Normal Users', value: 'ROLE_USER' },
                  { label: 'Reporters', value: 'ROLE_REPORTER' },
                  { label: 'Editors', value: 'ROLE_EDITOR' },
                  { label: 'Admins', value: 'ROLE_ADMIN' },
                ].map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setRoleFilter(tab.value)}
                    className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap font-medium ${
                      roleFilter === tab.value
                        ? 'bg-red-600 text-white font-semibold'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-1 border-l border-gray-200 pl-2">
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
                        ? 'bg-gray-800 text-white font-semibold'
                        : 'text-gray-500 hover:bg-gray-100'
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
              <Loader2 className="h-8 w-8 animate-spin text-red-600" />
              <p className="text-sm text-gray-500 font-medium">Loading registered users...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-red-600 gap-2">
              <AlertCircle className="h-8 w-8" />
              <p className="text-sm font-semibold">Failed to load users.</p>
              <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2 text-xs">
                Retry
              </Button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center text-gray-500">
              <Users className="h-10 w-10 mx-auto text-gray-300 mb-2" />
              <p className="text-sm font-medium">No users match your criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/75 text-gray-500 font-semibold border-b border-gray-200 uppercase tracking-wider">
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
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-3 px-4 font-semibold text-gray-900">
                        {u.fullName}
                      </td>
                      <td className="py-3 px-4 text-gray-600 font-mono text-[11px]">
                        {u.email}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {u.assignedLocalityName || <span className="text-gray-400 italic">None</span>}
                      </td>
                      <td className="py-3 px-4">
                        {getRoleBadge(u.role)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={isUpdating || u.id === user?.id}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="h-8 text-xs rounded border border-gray-300 bg-white px-2 py-1 font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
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
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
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
                            onClick={() => handleToggleStatus(u.id, true)}
                            className="h-7 text-xs border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800 gap-1"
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
                            onClick={() => handleToggleStatus(u.id, false)}
                            className="h-7 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 gap-1"
                            title="Activate account"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            Activate
                          </Button>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-gray-400 text-[11px]">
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
    </div>
  );
};
