import { createFileRoute, notFound } from '@tanstack/react-router'
import { getVaultById, getVaultNote } from '../../../lib/vault'
import { VaultShell } from '../../../components/vault/VaultShell'

export const Route = createFileRoute('/blog/$vaultId/')({
  loader: ({ params }) => {
    const vault = getVaultById(params.vaultId)
    if (!vault) throw notFound()
    const entryNote = getVaultNote(vault.id, vault.entrySlug) ?? vault.notes[0]
    if (!entryNote) throw notFound()
    return { vault, entryNote }
  },
  component: VaultEntryPage,
})

function VaultEntryPage() {
  const { vault, entryNote } = Route.useLoaderData()
  return <VaultShell vault={vault} activeNote={entryNote} />
}
