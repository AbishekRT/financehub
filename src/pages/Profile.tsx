import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { format } from "date-fns";
import { Pencil, Check, X } from "lucide-react";

const Profile = () => {
  const { user, profile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(profile?.display_name || "");
  const [saving, setSaving] = useState(false);

  const displayName = profile?.display_name || user?.email?.split("@")[0] || "User";
  const initials = displayName.slice(0, 2).toUpperCase();
  const createdAt = user?.created_at ? format(new Date(user.created_at), "dd MMM yyyy") : "—";

  const handleSave = async () => {
    if (!user || !newName.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: newName.trim() })
      .eq("id", user.id);
    if (error) {
      toast.error("Failed to update name");
    } else {
      toast.success("Display name updated");
      setEditing(false);
      // Refresh page to update profile context
      window.location.reload();
    }
    setSaving(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight">Profile</h2>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">{displayName}</CardTitle>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-muted-foreground">Display Name</Label>
              {editing ? (
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="h-9"
                    placeholder="Enter display name"
                  />
                  <Button size="icon" variant="ghost" className="h-9 w-9" onClick={handleSave} disabled={saving}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => { setEditing(false); setNewName(profile?.display_name || ""); }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm">{displayName}</p>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setNewName(displayName); setEditing(true); }}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
            <div>
              <Label className="text-muted-foreground">Email</Label>
              <p className="text-sm mt-1">{user?.email}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Account Created</Label>
              <p className="text-sm mt-1">{createdAt}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
