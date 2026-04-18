"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Map, Bell, Shield, User, Smartphone, Zap } from "lucide-react";

import { useState, useEffect } from "react";

export default function SettingsPage() {
  const [displayName, setDisplayName] = useState("Viper Explorer");
  const [bio, setBio] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem('fittrack_username');
    const savedBio = localStorage.getItem('fittrack_bio');
    if (savedUser) setDisplayName(savedUser);
    if (savedBio) setBio(savedBio);
  }, []);

  const handleSave = () => {
    localStorage.setItem('fittrack_username', displayName);
    localStorage.setItem('fittrack_bio', bio);
    alert("Identity sync successful.");
  };

  return (
    <div className="p-8 space-y-8 bg-black min-h-screen text-white">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight">System Settings</h1>
        <p className="text-white/60">Manage your tracking preferences and account security.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Navigation Sidebar (Local to settings) */}
        <div className="flex flex-col gap-2">
            {[
                { label: "Account", icon: User, active: true },
                { label: "Map Interface", icon: Map },
                { label: "Notifications", icon: Bell },
                { label: "Privacy & Security", icon: Shield },
                { label: "Device Sync", icon: Smartphone },
            ].map((item) => (
                <button 
                    key={item.label}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${item.active ? 'bg-white/10 text-white' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
                >
                    <item.icon size={20} />
                    <span className="font-medium">{item.label}</span>
                </button>
            ))}
        </div>

        {/* Settings Form */}
        <div className="md:col-span-2 space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>How you appear to other explorers.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="display-name">Display Name</Label>
                            <Input 
                                id="display-name" 
                                value={displayName} 
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="bg-white/5 border-white/10" 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="title">Preferred Title</Label>
                            <Input id="title" defaultValue="Elite Tracker" className="bg-white/5 border-white/10" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Input 
                            id="bio" 
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell the world your mission..." 
                            className="bg-white/5 border-white/10" 
                        />
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                <CardHeader>
                    <CardTitle>Global Tracking</CardTitle>
                    <CardDescription>Configure how your movement is shared.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>High Accuracy GPS</Label>
                            <p className="text-xs text-white/40">Uses more battery but provides precise territory claims.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Public Map Visibility</Label>
                            <p className="text-xs text-white/40">Allow other players to see your real-time path.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Ghost Mode</Label>
                            <p className="text-xs text-white/40">Hide your profile details while exploring.</p>
                        </div>
                        <Switch />
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
                <Button variant="outline" className="border-white/10 bg-white/5">Cancel</Button>
                <Button onClick={handleSave} className="bg-[#4285F4] hover:bg-[#3367D6] shadow-lg shadow-[#4285F4]/20">Save Changes</Button>
            </div>
        </div>
      </div>
    </div>
  );
}
