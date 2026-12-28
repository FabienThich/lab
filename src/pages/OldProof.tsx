import { Navigate, useParams } from 'react-router'
import { PROOFS } from '../proofs'
import { TOPICS } from '../topics'

/** Proofs had their own page once: /proofs/MPM2D/distance now opens that proof on its topic page. */
export default function OldProof() {
  const { id } = useParams()
  const proof = PROOFS.find((p) => p.id === id)
  const topic = TOPICS.find((t) => t.slug === id)
  return <Navigate to={proof ? `/${proof.page}?proof=${id}` : topic ? `/${topic.slug}?proof=main` : '/'} replace />
}
