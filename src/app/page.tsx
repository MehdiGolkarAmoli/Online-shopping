import { ComponentIndex } from "@/components/organisms/component-index";
import { CatalogLayout } from "@/components/templates/catalog-layout";

// Compose the public component catalog.
export default function Home() {
  return (
    <CatalogLayout title="کتابخانهٔ اجزای رابط">
      <ComponentIndex />
    </CatalogLayout>
  );
}
