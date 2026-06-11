"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

const schema = z.object({ name: z.string().min(2) });

export default function PerfilPage() {
  const router = useRouter();
  const { user, setUser, isAuthenticated } = useAuthStore();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }
    api.get("/users/me").then((r) => {
      setUser(r.data);
      reset({ name: r.data.name });
    });
  }, [isAuthenticated, router, reset, setUser]);

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      const res = await api.patch("/users/me", data);
      setUser(res.data);
      toast.success("Perfil atualizado");
    } catch {
      toast.error("Erro ao atualizar perfil");
    }
  };

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const upload = await api.post("/uploads/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const res = await api.patch("/users/me", { avatarUrl: upload.data.url });
      setUser(res.data);
      toast.success("Foto atualizada");
    } catch {
      toast.error("Erro no upload");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <Card>
        <CardHeader><CardTitle>Meu Perfil</CardTitle></CardHeader>
        <CardContent>
          {user?.avatarUrl && (
            <img src={user.avatarUrl} alt="" className="mx-auto mb-4 h-20 w-20 rounded-full object-cover" />
          )}
          <div className="mb-4">
            <Label>Alterar foto</Label>
            <Input type="file" accept="image/*" onChange={handleAvatar} />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Nome</Label>
              <Input {...register("name")} defaultValue={user?.name} />
            </div>
            <div>
              <Label>E-mail</Label>
              <Input value={user?.email || ""} disabled />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>Salvar</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
