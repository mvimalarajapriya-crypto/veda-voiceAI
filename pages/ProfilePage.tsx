import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { UserIcon, UploadIcon, SpinnerIcon } from '../components/icons';

interface ProfilePageProps {
  setPage: (page: 'studio' | 'profile') => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ setPage }) => {
  const { user, profile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setAvatarUrl(profile.avatar_url || null);
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      await updateProfile({ full_name: fullName, avatar_url: avatarUrl || undefined });
      setMessage('Profile updated successfully!');
    } catch (error: unknown) {
      const err = error as Error;
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user!.id}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const newAvatarUrl = data.publicUrl;

      setAvatarUrl(newAvatarUrl);
      await updateProfile({ avatar_url: newAvatarUrl });
      setMessage('Avatar updated successfully!');
    } catch (error: unknown) {
      const err = error as Error;
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 animate-fade-in overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-2xl mx-auto p-8 studio-card rounded-studio-card">
        <h1 className="text-2xl font-bold mb-6 text-studio-text-primary">Edit Profile</h1>
        <form onSubmit={handleUpdateProfile} className="space-y-6">
          <div className="flex items-center space-x-6">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-studio-divider" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-studio-elevated flex items-center justify-center border border-studio-divider">
                <UserIcon className="w-12 h-12 text-studio-text-secondary" />
              </div>
            )}
            <div>
              <label
                htmlFor="avatar-upload"
                className="cursor-pointer px-4 py-2 text-sm font-medium rounded-studio-card shadow-studio-card text-white bg-studio-saffron hover:opacity-90 flex items-center justify-center w-fit"
              >
                {uploading ? <SpinnerIcon className="w-5 h-5" /> : <UploadIcon className="w-5 h-5 mr-2" />}
                {uploading ? 'Uploading...' : 'Upload Avatar'}
              </label>
              <input
                id="avatar-upload"
                name="avatar-upload"
                type="file"
                className="sr-only"
                onChange={uploadAvatar}
                accept="image/*"
                disabled={uploading}
              />
              <p className="text-xs text-studio-text-secondary mt-2">PNG, JPG, GIF up to 1MB</p>
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-studio-text-secondary mb-2">Email</label>
            <input
              id="email"
              type="text"
              value={user?.email ?? ''}
              disabled
              className="w-full px-4 py-3 bg-studio-elevated/50 border border-studio-divider rounded-xl cursor-not-allowed text-studio-text-secondary"
            />
          </div>
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-studio-text-secondary mb-2">Full Name</label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 bg-studio-elevated border border-studio-divider rounded-xl focus:outline-none focus:border-studio-saffron/50 focus:ring-1 focus:ring-studio-saffron/20 text-studio-text-primary"
            />
          </div>
          <div className="flex items-center space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 font-semibold text-white bg-studio-saffron rounded-studio-card hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => setPage('studio')}
              className="px-6 py-3 font-semibold text-studio-text-primary bg-studio-elevated border border-studio-divider rounded-studio-card hover:bg-studio-border transition-colors"
            >
              Back to Studio
            </button>
          </div>
        </form>
        {error && <p className="mt-4 text-sm text-studio-red">{error}</p>}
        {message && <p className="mt-4 text-sm text-studio-green">{message}</p>}
      </div>
    </div>
  );
};
