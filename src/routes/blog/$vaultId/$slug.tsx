import { createFileRoute, notFound } from '@tanstack/react-router'
import { getVaultById, getVaultNote } from '../../../lib/vault'
import { VaultShell } from '../../../components/vault/VaultShell'

export const Route = createFileRoute('/blog/$vaultId/$slug')({
  loader: ({ params }) => {
    const vault = getVaultById(params.vaultId)
    if (!vault) throw notFound()
    const note = getVaultNote(vault.id, params.slug)
    if (!note) throw notFound()
    return { vault, note }
  },
  component: VaultNotePage,
})

function VaultNotePage() {
  const { vault, note } = Route.useLoaderData()
  return <VaultShell vault={vault} activeNote={note} />
}
