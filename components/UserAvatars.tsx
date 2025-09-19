
import React from 'react';
import type { User } from '../types';

interface UserAvatarsProps {
  users: User[];
}

const UserAvatars: React.FC<UserAvatarsProps> = ({ users }) => {
  if (users.length === 0) {
    return null;
  }
  
  // Display a max of 5 avatars, then a +N indicator
  const MAX_AVATARS = 5;
  const displayUsers = users.slice(0, MAX_AVATARS);
  const extraUsers = users.length - MAX_AVATARS;

  return (
    <div className="flex items-center -space-x-2" title={`${users.length} user(s) active`}>
      {displayUsers.map(user => (
        <div
          key={user.id}
          className="h-8 w-8 rounded-full border-2 border-slate-900 flex items-center justify-center text-white font-bold text-xs shadow-md"
          style={{ backgroundColor: user.color }}
          title={user.id}
        >
          {user.id.substring(5, 7).toUpperCase()}
        </div>
      ))}
      {extraUsers > 0 && (
        <div className="h-8 w-8 rounded-full border-2 border-slate-900 bg-slate-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
          +{extraUsers}
        </div>
      )}
    </div>
  );
};

export default UserAvatars;
