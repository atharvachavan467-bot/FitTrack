"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Globe, Mail, Shield, User, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { toast } from "@/hooks/use-toast";

const formSchema = z.object({
  username: z.string().min(2, "Handler must be at least 2 characters.").optional(),
  email: z.string().email("Invalid telemetry endpoint (email)."),
  password: z.string().min(8, "Security phrase must be at least 8 characters."),
});

export function LoginForm() {
  const router = useRouter();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    try {
        if (isRegistering) {
            // REGISTER FLOW
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
            });
            
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Registration failed");

            toast({ title: "IDENTITY CREATED", description: "Node authorized. Proceeding to login." });
            setIsRegistering(false);
        } else {
            // LOGIN FLOW
            const result = await signIn("credentials", {
                redirect: false,
                email: values.email,
                password: values.password,
            });

            if (result?.error) {
                throw new Error(result.error);
            }

            toast({ title: "HANDSHAKE COMPLETE", description: "Identity verified. Entering mesh..." });
            router.push("/dashboard");
        }
    } catch (error: any) {
        toast({ 
            title: "AUTH FAILURE", 
            description: error.message,
            variant: "destructive"
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="w-full space-y-8">
      <div className="space-y-2">
        <h3 className="text-2xl font-black italic tracking-tighter uppercase">
            {isRegistering ? "CREATE IDENTITY" : "CORE AUTHENTICATION"}
        </h3>
        <p className="text-[10px] text-white/30 font-mono uppercase tracking-[0.2em]">
            {isRegistering ? "Register your node on the global mesh" : "Verification sequence required for access"}
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {isRegistering && (
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/40">Digital Handler</FormLabel>
                  <FormControl>
                    <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={18} />
                        <Input 
                            placeholder="ViperExplorer" 
                            {...field} 
                            className="h-14 pl-12 bg-white/5 border-white/10 focus:border-primary/50 text-white font-mono rounded-xl transition-all"
                        />
                    </div>
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-mono italic" />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/40">Telemetry Endpoint</FormLabel>
                <FormControl>
                  <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={18} />
                      <Input 
                          placeholder="node@fit-track.io" 
                          {...field} 
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-primary/50 text-white font-mono rounded-xl transition-all"
                      />
                  </div>
                </FormControl>
                <FormMessage className="text-[10px] uppercase font-mono italic" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-white/40">Security Phrase</FormLabel>
                <FormControl>
                  <div className="relative group">
                      <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={18} />
                      <Input 
                          type="password" 
                          placeholder="••••••••"
                          {...field} 
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-primary/50 text-white font-mono rounded-xl transition-all"
                      />
                  </div>
                </FormControl>
                <FormMessage className="text-[10px] uppercase font-mono italic" />
              </FormItem>
            )}
          />

          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full h-14 bg-primary hover:bg-blue-600 text-white font-black italic tracking-tight rounded-xl shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center justify-center"
          >
            {isLoading ? (
                <Loader2 className="animate-spin mr-2" />
            ) : (
                <>
                    {isRegistering ? "Sign up" : "Sign in"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                </>
            )}
          </Button>
        </form>
      </Form>

      <div className="pt-4 border-t border-white/5 flex flex-col items-center gap-4">
          <p className="text-[10px] font-mono text-white/20 uppercase tracking-widest">
            {isRegistering ? "Existing node detected?" : "New operative entry?"}
          </p>
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-xs font-black italic tracking-tighter text-primary hover:text-white transition-all uppercase"
          >
            {isRegistering ? "<< Back to Login" : "Initialize Registration >>"}
          </button>
      </div>
    </div>
  );
}
