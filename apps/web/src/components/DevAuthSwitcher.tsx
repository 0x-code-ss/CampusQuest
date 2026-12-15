import type { UserRole } from '../lib/auth';

interface DevAuthSwitcherProps {
  role: UserRole | null;
  busy: boolean;
  onRoleChange: (role: UserRole) => void;
}

export default function DevAuthSwitcher({
  role,
  busy,
  onRoleChange,
}: DevAuthSwitcherProps) {
  return (
    <div
      className="role-switch"
      role="group"
      aria-label="Development authentication"
      aria-busy={busy}
    >
      {(['student', 'moderator'] as const).map((value) => (
        <button
          key={value}
          type="button"
          disabled={busy}
          aria-pressed={role === value}
          aria-label={value === 'moderator' ? 'Moderator' : 'Student'}
          onClick={() => onRoleChange(value)}
          title={`Sign in as ${value}`}
        >
          {value === 'student' ? 'Student' : 'Mod'}
        </button>
      ))}
    </div>
  );
}
