import { useSearchParams } from 'react-router'
import { CatalogList } from '@/components/admin/CatalogList'
import { PageContainer } from '@/components/common/PageContainer'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CATALOG_KINDS, type CatalogKind } from '@/types/admin'

const labels: Record<CatalogKind, string> = { 'business-units': 'Business units', 'access-groups': 'Access groups' }

export function AccessCatalogPage() {
  const [params, setParams] = useSearchParams()
  const kind = CATALOG_KINDS.find((value) => value === params.get('type')) ?? 'business-units'

  return (
    <PageContainer description="Manage the business units and access groups that can be assigned to users.">
      <Tabs value={kind} onValueChange={(value) => setParams({ type: value }, { replace: true })}>
        <TabsList aria-label="List">
          {CATALOG_KINDS.map((value) => (
            <TabsTrigger key={value} value={value} className="text-muted-foreground data-active:text-foreground">
              {labels[value]}
            </TabsTrigger>
          ))}
        </TabsList>
        {/* Only the selected tab is mounted, so each visit loads fresh data. */}
        {CATALOG_KINDS.map((value) => (
          <TabsContent key={value} value={value}>
            <CatalogList kind={value} />
          </TabsContent>
        ))}
      </Tabs>
    </PageContainer>
  )
}
