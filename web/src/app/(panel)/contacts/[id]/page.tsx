import { ContactProfile } from '@/feature/contacts/ui/ContactProfile';

export default async function ContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ContactProfile id={id} />;
}
