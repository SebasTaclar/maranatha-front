# Plan: Campos del formulario de producto (Nombre, Categoría→Subcategoría, SKU, Precio + Descuento % + IVA, Variantes, Descripción)

## Decisiones del usuario
- **Descuento**: campo de % que calcula el precio. **El descuento se guarda en el campo existente `original_price`** (no se crea columna nueva): `originalPrice = precio base` y `price = round(base × (1 − %/100))`. Al editar, el % se recalcula desde `original_price` vs `price`.
- **IVA**: checkbox "Aplica IVA" con tarifa fija del 19%.
- **Variantes**: se usa el campo `colors` para las variantes (Morado, Azul, Verde, Gris, Colombia… + texto libre).
- **Subcategoría del producto**: se guarda en `extraData` de la tabla products (igual que en categorías).

## Estado actual (lo que ya existe en "Nuevo Producto" — AdminDashboardSimple.vue)
| Campo | Estado |
|---|---|
| Nombre | ✅ `productForm.name` |
| Categoría | ✅ select |
| Subcategoría (nivel producto) | ❌ falta |
| SKU | ✅ `productForm.sku` |
| Precio base | ✅ `productForm.price` |
| Descuento % | ❌ solo hay "Precio Original" en $ |
| Aplica IVA | ❌ falta |
| Variantes (Color) | ⚠️ hoy son "Tallas Disponibles" (Bebe/T2…T10) en `colors` |
| Descripción | ✅ textarea |
| Imágenes | ✅ URLs con imagen principal |

## Cambios a implementar

### 1. `src/types/ProductType.ts`
- Agregar `extraData?: Record<string, unknown>` a `Product`, `CreateProductRequest`, `UpdateProductRequest`, `CreateProductResponse`.

### 2. `src/composables/useProducts.ts`
- Agregar `extraData?` a la interface local `Product`.
- Pasar `extraData` en `addProduct` (createProduct).

### 3. `src/composables/useBackendProducts.ts`
- Mapear `extraData` al cargar productos (loadProducts y createProduct response: `item.extraData ?? productData.extraData`).
- Incluir `extraData` en el payload de create y update (filtrando `undefined`).

### 4. `src/components/AdminDashboardSimple.vue` — formulario de producto

**Template:**
- Fila de precios: "Precio base *" (input existente) + nuevo campo **"Descuento (%)"** (0–90). Debajo, texto en vivo: "Precio final: $X (–Y%)" cuando hay descuento.
- Nueva fila tras Categoría/Estado: **"Subcategoría"** (select con las subcategorías de la categoría elegida, leídas de `category.extraData.subcategory`) + checkbox **"Aplica IVA"** con nota "Se registra IVA del 19%".
- Sección "Tallas Disponibles" → **"Variantes (Color)"**: chips rápidos `['Morado','Azul','Verde','Gris','Colombia']` + input de texto libre "Agregar variante…" (Enter o botón) que agrega a `colors`. Mantener el listado de seleccionadas con ✕.

**Script:**
- Reemplazar `materialOptions` por `variantOptions` (reutilizar `isMaterialSelected` / `toggleProductMaterial` que ya operan sobre `productForm.colors`).
- Nuevos refs: `discountPercent = ref(0)`, `productSubcategory = ref('')`, `productAplicaIva = ref(false)`.
- Helpers: `getProductExtraData(product)` (parsea `extraData` objeto o string JSON).
- `editProduct`: `productForm.price = product.originalPrice ?? product.price`; `discountPercent = originalPrice ? round((originalPrice − price)/originalPrice×100) : 0`; `productSubcategory` y `productAplicaIva` desde `extraData`.
- `saveProduct`: precio final `= round(base × (1 − d/100))`, `originalPrice = base` si hay descuento; `extraData = { ...extraDataPrevio, subcategory, aplicaIva }`.
- `closeProductForm`: reset de los 3 nuevos refs.

### 5. Etiquetas en la tienda (colors ahora son variantes)
- `src/views/CategoryProducts.vue` y `src/components/ProductCard.vue`: modal "Escoge tu talla" → **"Escoge tu variante"**; "talla(s) seleccionada(s)" → "variante(s) seleccionada(s)".

## Notas / requerimientos de backend
- El **descuento** usa el campo existente `original_price`: sin cambios de backend.
- La tabla **products** necesita columna `extraData` (JSON) aceptada en POST/PUT y devuelta en GET (como ya se hizo con categories).
- IVA 19%: solo se registra en `extraData.aplicaIva`; no altera el precio mostrado (según lo acordado).
- Verificación: `npm run type-check` + `npx eslint` sobre archivos tocados.
