import { redirect } from 'next/navigation'

/** A CV is named and created from the Resumes page, so /studio/new goes there. */
export default function NewStudioPage() {
  redirect('/dashboard/resumes')
}
