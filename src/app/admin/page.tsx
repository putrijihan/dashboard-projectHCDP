import React from 'react'
import SectionDemografiPeserta from './sections/SectionDemografiPeserta'
import SectionHasilPemetaan from './sections/SectionHasilPemetaan'

export default function Page () {
  return (
    <main>
      <SectionDemografiPeserta />
      <SectionHasilPemetaan />
    </main>
  )
}
