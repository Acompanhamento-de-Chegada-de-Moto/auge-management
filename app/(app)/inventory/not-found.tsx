import { ResourceNotFound } from "@/components/layout/resource-not-found";

export default function InventoryNotFound() {
  return (
    <ResourceNotFound
      title="Motocicleta não encontrada"
      returnHref="/inventory"
      returnLabel="Voltar ao estoque"
    />
  );
}
