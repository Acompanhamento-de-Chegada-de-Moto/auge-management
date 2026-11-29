import { ResourceNotFound } from "@/components/layout/resource-not-found";

export default function BdcNotFound() {
  return (
    <ResourceNotFound
      returnHref="/bdc"
      returnLabel="Voltar à lista de clientes"
    />
  );
}
