<template>
  <div class="pa-4">
    <p class="text-body-large">Deze toolbox is mogelijk gemaakt door RWS in samenwerking met Deltares.</p>
    <p class="text-body-large">De toolbox maakt het mogelijk om diverse ingrepen te simuleren via online interactie met de stationaire schematisatie in iMODFLOW van LHM3.4. Meer weten, neem dan contact op met <a href="mailto:helpdesk.nhi@deltares.nl?&subject=Online modelling feedback&body=Ik heb de online modelling tool gezien en getest en ik wil graag meer weten of heb opmerkingen over deze tool.">Helpdesk NHI</a>.</p>

    <v-row density="compact" justify="center">
      <v-col cols="4">
        <img alt="Deltares" class="about__deltares-logo" src="@/assets/img/deltares-logo.png">
      </v-col>

      <v-col cols="7">
        <img alt="Rijkswaterstaat" class="about__rws-logo" src="@/assets/img/Rijkswaterstaat_logo.png">
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
  .about__deltares-logo {
    max-width: 200px;
    padding-top: 20px;
    padding-right: 1px;
  }

  .about__rws-logo {
    max-width: 200px;
  }
</style>
