"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/lib/api";

const schema = z.object({ email: z.string().email("E-mail inválido") });

export default function RecuperarSenhaPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      const res = await api.post("/auth/forgot-password", data);
      toast.success(res.data.message);
      if (res.data.resetToken) {
        toast.info(`Token dev (copie): ${res.data.resetToken}`, { duration: 10000 });
      }
    } catch {
      toast.error("Erro ao solicitar recuperação");
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Recuperar senha</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && <p className="mt-1 text-sm text-red-500">{String(errors.email.message)}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>Enviar</Button>
          </form>
          <p className="mt-4 text-center text-sm">
            <Link href="/login" className="text-emerald-600 hover:underline">Voltar ao login</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
