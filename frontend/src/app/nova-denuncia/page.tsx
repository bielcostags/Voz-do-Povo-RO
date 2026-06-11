"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPicker } from "@/components/maps/map-picker";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import type { Categoria } from "@/types";

const schema = z.object({
  categoriaId: z.string().uuid("Selecione uma categoria"),
  descricao: z.string().min(10, "Mínimo 10 caracteres"),
  bairro: z.string().min(2, "Informe o bairro"),
  endereco: z.string().optional(),
  anonima: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function NovaDenunciaPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [images, setImages] = useState<{ url: string; publicId: string }[]>([]);
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({});
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { anonima: false },
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }
    api.get<Categoria[]>("/categories").then((r) => setCategorias(r.data));
  }, [isAuthenticated, router]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        const { data } = await api.post("/uploads/image", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setImages((prev) => [...prev, data]);
      }
    } catch {
      toast.error("Erro no upload da imagem");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!images.length) {
      toast.error("Adicione pelo menos uma imagem");
      return;
    }
    try {
      await api.post("/denuncias", {
        ...data,
        latitude: coords.lat,
        longitude: coords.lng,
        anexos: images.map((img, i) => ({
          ...img,
          principal: i === 0,
          ordem: i,
        })),
      });
      toast.success("Denúncia registrada! Aguarde aprovação.");
      router.push("/");
    } catch {
      toast.error("Erro ao registrar denúncia");
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Nova Denúncia</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Categoria</Label>
              <select className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm" {...register("categoriaId")}>
                <option value="">Selecione...</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
              {errors.categoriaId && <p className="mt-1 text-sm text-red-500">{errors.categoriaId.message}</p>}
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea {...register("descricao")} placeholder="Descreva o problema..." />
              {errors.descricao && <p className="mt-1 text-sm text-red-500">{errors.descricao.message}</p>}
            </div>
            <div>
              <Label>Bairro</Label>
              <Input {...register("bairro")} placeholder="Ex: Centro" />
              {errors.bairro && <p className="mt-1 text-sm text-red-500">{errors.bairro.message}</p>}
            </div>
            <div>
              <Label>Endereço (opcional)</Label>
              <Input {...register("endereco")} />
            </div>
            <div>
              <Label>Localização no mapa</Label>
              <MapPicker
                latitude={coords.lat}
                longitude={coords.lng}
                onChange={(lat, lng) => setCoords({ lat, lng })}
              />
            </div>
            <div>
              <Label>Imagens *</Label>
              <Input type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} />
              {images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {images.map((img, i) => (
                    <img key={i} src={img.url} alt="" className="h-20 w-20 rounded-lg object-cover" />
                  ))}
                </div>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("anonima")} />
              Denúncia anônima
            </label>
            <Button type="submit" className="w-full" disabled={isSubmitting || uploading}>
              {isSubmitting ? "Enviando..." : "Registrar denúncia"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
