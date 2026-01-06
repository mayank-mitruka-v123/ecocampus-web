import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { getDatabase, ref, get, set } from "firebase/database";
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const db = getDatabase();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    department: "",
    registerNumber: "",
    anonymous: false,
  });

  useEffect(() => {
    if (!user) return;

    const profileRef = ref(db, `profiles/${user.uid}`);
    get(profileRef).then((snap) => {
      if (snap.exists()) {
        setForm(snap.val());
      } else {
        setForm({
          name: user.displayName || "",
          department: "",
          registerNumber: "",
          anonymous: false,
        });
      }
      setLoading(false);
    });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    await set(ref(db, `profiles/${user.uid}`), form);

    toast({
      title: "Profile updated ✅",
      description: "Your profile settings have been saved",
    });
  };

  if (!user) return null;
  if (loading) return null;

  return (
    <div className="container mx-auto max-w-xl py-10">
      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <img
            src={user.photoURL || ""}
            alt="profile"
            className="h-20 w-20 rounded-full border"
          />
          <div>
            <h2 className="text-xl font-bold">{user.displayName}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <Label>Department</Label>
            <Input
              placeholder="e.g. Computer Science"
              value={form.department}
              onChange={(e) =>
                setForm({ ...form, department: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Register Number</Label>
            <Input
              placeholder="University Reg No"
              value={form.registerNumber}
              onChange={(e) =>
                setForm({ ...form, registerNumber: e.target.value })
              }
            />
          </div>

          {/* 🔒 ANONYMOUS TOGGLE */}
          <div className="flex items-center justify-between border rounded-lg p-4">
            <div>
              <p className="font-medium">Post Anonymously</p>
              <p className="text-sm text-muted-foreground">
                Hide your email & identity on listings
              </p>
            </div>
            <Switch
              checked={form.anonymous}
              onCheckedChange={(v) =>
                setForm({ ...form, anonymous: v })
              }
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button className="flex-1" onClick={handleSave}>
            Save Changes
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => window.history.back()}
          >
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Profile;
