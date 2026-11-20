"use client"

import { Section } from "../new-application/fields"
import { PersonFields } from "./person-fields"

/** Step 3: the next of kin, BVN first: who to reach if the applicant can't be reached. */
export function NextOfKinStep() {
  return (
    <Section title="Next of kin" description="Who to reach if the applicant can't be reached.">
      <PersonFields path="next_of_kin" />
    </Section>
  )
}
