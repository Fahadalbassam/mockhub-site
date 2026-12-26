import type { Metadata } from "next"
import { PostJob } from "@/components/company/post-job"
import { PostJobHeader } from "@/components/company/post-job-header"

export const metadata: Metadata = { title: "نشر وظيفة" }

export default function NewJob() {
  return (
    <>
      <PostJobHeader />
      <PostJob />
    </>
  )
}
