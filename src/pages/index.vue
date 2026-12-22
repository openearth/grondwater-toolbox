<template>
  <app-header />

  <v-main>
    <section>
      <v-img cover :height="250" position="50% 36%" :src="headerImage">
        <v-container class="tool-tiles d-flex align-center">
          <v-row align="center" density="compact" justify="center">
            <v-col v-for="tool in tools" :key="tool.id" cols="6" md="3">
              <v-card
                class="tool-tile text-center"
                height="100%"
                :to="{ name: 'tool-introduction', params: { config: tool.id } }"
                variant="outlined"
              >
                <v-card-text class="text-medium-emphasis pa-3 pa-sm-4">
                  <v-icon color="primary" :icon="TOOL_PRESENTATION[tool.id].icon" size="32" />

                  <div class="text-title-small mt-1">
                    {{ TOOL_PRESENTATION[tool.id].title }}
                  </div>

                  <div class="text-body-small">
                    {{ TOOL_PRESENTATION[tool.id].description }}
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </v-img>
    </section>

    <section>
      <v-container class="py-16">
        <v-row density="compact" justify="center">
          <v-col md="10" sm="12" xl="6">
            <h1 class="text-headline-large mb-6">Direct Online Grondwatereffect Tool (DOG Tool) - 3D grondwater effectberekening van ingrepen</h1>
            <p class="text-body-large">Op deze pagina presenteren wij een verzameling van eenvoudige tools waarmee u geavanceerde drie dimensionale grondwatermodellen kunt aansturen. U kunt met deze tools eenvoudige verkennende berekeningen uitvoeren zonder dat u uitgebreide kennis hoeft te hebben van de achterliggende modellen en software. Mocht u wel meer willen weten over de achterliggende modellen en/of ook gebruik willen maken van de niet-stationaire versie van het LHM om detail berekeningen uit te voeren, volg dan de instructies op welke via <a href="https://nhi.nu/" target="_blank">NHI.nu</a> beschikbaar zijn.</p>
            <p class="text-body-large">De berekeningen worden gedaan met een stationaire MODFLOW versie waarbij voor de peilen van het hoofd watersysteem gebruik gemaakt wordt van het winterpeil. Daarnaast wordt voor de grondwateraanvulling uitgegaan van een gemiddelde.</p>
            <p class="text-body-large">De berekende effecten zijn indicatief en kunnen gebruikt worden bij het verkennen van ingrepen. De website is met de grootst mogelijke zorgvuldigheid opgezet. Echter, de website dient slechts voor informatieve doeleinden. Er kunnen geen rechten aan de informatie op de website worden ontleend en het gebruik van de website en de aangeboden informatie is voor uw eigen rekening en risico. Noch Deltares, noch andere partijen bij het NHI, aanvaarden enige vorm van aansprakelijkheid - uit welke hoofde dan ook - voor enige vorm van schade (met inbegrip van zaakschade, vermogensschade als gevolg van materiële schade en zuivere vermogensschade) die op enigerlei wijze voortvloeit uit de werking van en/of het gebruik van (informatie op) de website.</p>
            <p class="text-body-large">Noch Deltares noch andere partijen betrokken bij het NHI kunnen garanderen dat de website virusvrij is of zonder fouten en/of onderbrekingen zal functioneren. De website kan te allen tijde worden gewijzigd door Deltares. Op de website alsmede op deze voorwaarden is Nederlands recht van toepassing.</p>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <section class="bg-blue-lighten-5 text-high-emphasis">
      <v-container class="py-16">
        <v-row density="compact" justify="center">
          <v-col md="10" sm="12" xl="6">
            <h2 class="text-headline-large mb-6">Beschikbare tools</h2>
          </v-col>
        </v-row>

        <v-row density="compact" justify="center">
          <v-col md="10" sm="12" xl="6">
            <v-card
              v-for="tool in tools"
              :key="tool.id"
              class="tool-card mb-6"
              variant="outlined"
            >
              <v-card-title class="text-headline-small text-wrap">
                {{ tool.name }}
              </v-card-title>

              <v-card-subtitle class="text-wrap">
                {{ tool.title }}
              </v-card-subtitle>

              <v-card-text class="text-medium-emphasis">{{ tool.description }}</v-card-text>

              <v-card-actions>
                <v-btn
                  color="primary"
                  :to="{ name: 'tool-introduction', params: { config: tool.id } }"
                  variant="text"
                >
                  Bekijken
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <section>
      <v-container class="py-16">
        <v-row density="compact" justify="center">
          <v-col md="10" sm="12" xl="6">
            <p class="text-body-large">De Direct Online Grondwatereffect Tool (DOG tool) is mogelijk gemaakt door RWS in samenwerking met Deltares.</p>
            <p class="text-body-large">De toolbox maakt het mogelijk om diverse ingrepen te simuleren via online interactie met de stationaire schematisatie in iMODFLOW van LHM3.4. Meer weten, neem dan contact op met <a href="mailto:deltaresdata@deltares.nl?&subject=Online modelling feedback&body=Ik heb de online modelling tool gezien en getest en ik wil graag meer weten of heb opmerkingen over deze tool.">Helpdesk Data van Deltares</a>.</p>
          </v-col>
        </v-row>

        <v-row density="compact" justify="center">
          <v-col md="2" sm="4" xl="1">
            <img alt="Deltares" class="deltares_logo" src="@/assets/img/deltares-logo.png">
          </v-col>

          <v-col md="2" sm="4" xl="1">
            <img alt="Rijkswaterstaat" class="rws_logo" src="@/assets/img/Rijkswaterstaat_logo.png">
          </v-col>
        </v-row>
      </v-container>
    </section>
  </v-main>

  <v-footer class="flex-grow-0" color="primary">
    <v-container>
      <v-row density="compact" justify="center">
        <v-col>
          <span class="text-body-medium">&copy; Deltares - {{ currentYear }}</span>
          {{ ' ' }}
          <span class="text-body-medium">RWS GPO - {{ currentYear }}</span>
        </v-col>
      </v-row>
    </v-container>
  </v-footer>
</template>

<script setup>
  import headerImage from '@/assets/img/header.jpg'
  import { tools } from '@/config/tools'

  const TOOL_PRESENTATION = {
    abstraction: {
      icon: 'mdi-water-pump',
      title: 'Grondwater onttrekken',
      description: 'Effect van een onttrekking',
    },
    drainage: {
      icon: 'mdi-arrow-collapse-down',
      title: 'Ontwatering verlagen',
      description: 'Effect van verlagen ontwatering',
    },
    brl: {
      icon: 'mdi-waves',
      title: 'Maatregelen in watersysteem',
      description: 'Effect van ingrepen in watergangen',
    },
    dig: {
      icon: 'mdi-shovel',
      title: 'Waterbodem ontgraven',
      description: 'Effect van een ontgraving',
    },
  }

  const currentYear = new Date().getFullYear()

  useToolStore().reset()
  useMapStore().reset()
  useSelectionsStore().reset()
  useProfileStore().reset()
</script>

<style scoped>
  .tool-tiles {
    height: 250px;
    padding-top: 12px;
    padding-bottom: 12px;
  }

  .tool-tile {
    background-color: rgba(255, 255, 255, 0.5) !important;
    border-color: rgba(255, 255, 255, 0.65) !important;
    color: #263238;
    text-decoration: none;
    transition: background-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
    backdrop-filter: blur(4px);
  }

  .tool-tile:hover,
  .tool-tile:focus {
    background-color: rgba(255, 255, 255, 0.65) !important;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
    transform: translateY(-2px);
  }

  .tool-card {
    border-color: #bbdefb;
    background-color: #fff;
    transition: box-shadow 0.2s ease, transform 0.2s ease;
  }

  .tool-card:hover,
  .tool-card:focus-within {
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
    transform: translateY(-2px);
  }

  .deltares_logo {
    max-width: 200px;
    padding-top: 20px;
    padding-right: 40px;
  }

  .rws_logo {
    max-width: 200px;
  }
</style>
