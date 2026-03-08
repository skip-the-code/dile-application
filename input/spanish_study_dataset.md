# Spanish Study Dataset (Consolidated + Normalized)

## Purpose
This document consolidates the uploaded Spanish study materials into one normalized dataset for use in a Spanish study app.

## Design principles
- Duplicates removed where the lemma is the same.
- Canonical forms preferred:
  - verbs in infinitive (`hablar`, `comer`, `vivir`)
  - nouns/adjectives in singular masculine by default, with feminine/plural notes where helpful
  - accents preserved in standard written Spanish
- Common variants are kept only when useful for learners (for example `boleto / billete / pasaje`, `ordenador / computadora`).
- Some entries were corrected or standardized where the source files were inconsistent.
- The dataset is organized for easy parsing by an AI agent.

---

## 1) Source coverage summary

### Core source themes found in the uploaded files
- CEFR-style level map from A1 to C2
- alphabet, pronunciation notes, numbers, ordinals, colors, time
- greetings and survival Spanish
- ser vs estar
- present, preterite, imperfect, present perfect, future, gerund, conditional, subjunctive
- articles, nouns, adjectives, pronouns, adverbs, prepositions, conjunction-related sentence building
- punctuation and accentuation
- vocabulary by theme: family, food, fruit, vegetables, animals, geography, travel, work, health, technology, emotions, routines
- many practice sheets focused on tense contrast, pronouns, possessives, demonstratives, `hay`, `por/para`, and irregular verbs

### High-value normalization decisions
- `veintidós`, `veintitrés`, `veintiséis` standardized with accents
- `doscientos` standardized (one file had `docientos`)
- `millón` standardized with accent
- `coreano` preferred over nonstandard `koreano`
- demonstrative pronouns kept without accent: `este`, `ese`, `aquel`, `esto`, `eso`, `aquello`
- `solo` not accented when used as adverb or adjective in standard modern spelling
- `setiembre` retained as regional variant, with `septiembre` marked as the most widely taught standard

---

## 2) CEFR roadmap

```yaml
cefr_roadmap:
  A1:
    focus:
      - greetings and introductions
      - alphabet and pronunciation basics
      - numbers, dates, time
      - colors and basic adjectives
      - core verbs: ser, estar, tener, ir, llamarse
      - simple present tense
      - basic articles and personal pronouns
      - simple questions and needs
    communicative_goals:
      - say name, origin, nationality
      - ask basic personal questions
      - order food and identify objects
  A2:
    focus:
      - daily routines
      - shopping, transport, weather, directions
      - common irregular present forms
      - introduction to past events
      - direct object pronouns
      - common prepositions
    communicative_goals:
      - talk about habits and preferences
      - ask for directions and make purchases
      - describe recent experiences
  B1:
    focus:
      - preterite vs imperfect
      - future and basic conditional
      - reflexive verbs
      - connectors for longer sentences
      - work, travel, hobbies, opinions
    communicative_goals:
      - narrate past events
      - explain plans and comparisons
      - write messages and short narratives
  B2:
    focus:
      - present subjunctive
      - more idiomatic language
      - passive voice introduction
      - hypothetical structures
    communicative_goals:
      - discuss abstract topics
      - debate and justify opinions
      - explain complex ideas more naturally
  C1:
    focus:
      - advanced register control
      - nuanced argumentation
      - complex conditionals
      - advanced periphrastic constructions
    communicative_goals:
      - present structured arguments
      - adapt tone by audience and context
  C2:
    focus:
      - stylistic flexibility
      - rare vocabulary and cultural references
      - subtle discourse control
    communicative_goals:
      - understand and produce near-native discourse
```

---

## 3) Normalization rules for app ingestion

```yaml
normalization_rules:
  lemma_policy:
    verbs: infinitive
    nouns: singular
    adjectives: singular_masculine_default
  accent_policy: preserve_standard_spanish_accents
  variants_policy:
    keep_if:
      - regionally_common
      - meaning_changes
      - learner_high_value
  duplicate_policy:
    merge_same_lemma_across_files: true
    keep_examples_separately: true
  pronoun_policy:
    include_function_labels: true
  tense_policy:
    store_conjugation_patterns_separately: true
```

---

## 4) Pronunciation and writing system

```yaml
alphabet:
  letters:
    - {letter: a, name: a}
    - {letter: b, name: be}
    - {letter: c, name: ce}
    - {letter: d, name: de}
    - {letter: e, name: e}
    - {letter: f, name: efe}
    - {letter: g, name: ge}
    - {letter: h, name: hache}
    - {letter: i, name: i}
    - {letter: j, name: jota}
    - {letter: k, name: ka}
    - {letter: l, name: ele}
    - {letter: m, name: eme}
    - {letter: n, name: ene}
    - {letter: ñ, name: eñe}
    - {letter: o, name: o}
    - {letter: p, name: pe}
    - {letter: q, name: cu}
    - {letter: r, name: ere}
    - {letter: s, name: ese}
    - {letter: t, name: te}
    - {letter: u, name: u}
    - {letter: v, name: ve}
    - {letter: w, name: doble ve}
    - {letter: x, name: equis}
    - {letter: y, name: ye}
    - {letter: z, name: zeta}
  pronunciation_notes:
    - c_before_a_o_u: hard_k_sound
    - c_before_e_i: s_or_th_depends_on_region
    - g_before_a_o_u: hard_g
    - g_before_e_i: soft_like_j
    - h: silent
    - ll: often_y_sound_in_many_regions
    - y: vowel_i_or_consonant_y_sound_depends_on_position
    - r_vs_rr: tap_vs_trill
    - x: ks_or_s_or_j_depends_on_word
    - z: s_or_th_depends_on_region
  regional_labels:
    - seseo
    - ceceo
    - yeismo
```

### Accentuation
```yaml
accentuation:
  agudas:
    rule: accent_if_stressed_on_last_syllable_and_ends_in_vowel_n_or_s
    examples: [canción, además, sofá, comí]
  llanas_graves:
    rule: accent_if_stressed_on_penultimate_and_does_not_end_in_vowel_n_or_s
    examples: [débil, lápiz, fértil]
  esdrujulas:
    rule: always_take_written_accent
    examples: [teléfono, árboles, brújula]
  sobresdrujulas:
    rule: always_take_written_accent
    examples: [cómetela, cámbiatela]
  diacritic_tilde_examples:
    - de_vs_dé
    - mi_vs_mí
    - tu_vs_tú
    - el_vs_él
    - que_vs_qué
    - como_vs_cómo
  notes:
    - adverbs_ending_in_mente_keep_the_accent_of_the_base_adjective_if_it_has_one
    - demonstratives_do_not_take_tilde_in_current_standard_orthography
    - solo_normally_has_no_tilde_in_current_standard_orthography
```

### Punctuation
```yaml
punctuation:
  punto_y_seguido: separates_sentences_within_same_paragraph
  punto_y_aparte: separates_paragraphs
  punto_final: ends_text
  coma:
    uses:
      - lists
      - subordinate_or_parenthetical_information
      - vocatives
    warning: do_not_place_between_subject_and_main_verb
  punto_y_coma:
    uses:
      - complex_lists_with_internal_commas
      - closely_related_long_clauses
  dos_puntos:
    uses:
      - quotations
      - explanations
      - enumerations
      - openings_in_letters_or_formal_emails
```

---

## 5) High-frequency survival Spanish

```yaml
survival_spanish:
  greetings:
    - hola
    - buenos_dias
    - buenas_tardes
    - buenas_noches
  farewells:
    - adios
    - chao
    - hasta_luego
    - nos_vemos
  politeness:
    - gracias
    - de_nada
    - por_favor
    - perdon
    - disculpa
    - lo_siento
    - buen_provecho
    - mucho_gusto
  basic_questions:
    - como_te_llamas
    - como_estas
    - de_donde_eres
    - donde_vives
    - que_hora_es
    - cuanto_cuesta
```

---

## 6) Core grammar map

### Articles
```yaml
articles:
  definite: [el, la, los, las]
  indefinite: [un, una, unos, unas]
  neuter: [lo]
  notes:
    - lo_is_used_for_neuter_abstract_ideas
    - article_gender_and_number_must_match_the_noun
```

### Nouns
```yaml
noun_types:
  proper: [María, Juan, Colombia, Montevideo, Asia]
  common: [mesa, amigo, ciudad]
  concrete: [manzana, mesa]
  abstract: [libertad, felicidad, odio]
  countable: [libro, perro, taza]
  uncountable: [agua, azúcar, harina]
  individual: [pez, árbol, persona]
  collective: [cardumen]
  primitive_and_derived:
    - {base: zapato, derived: zapatería}
    - {base: helado, derived: heladería}
    - {base: pan, derived: panadería}
  compound_examples: [lavarropas, paraguas]
```

### Adjectives
```yaml
adjective_classes:
  qualitative:
    examples: [grande, pequeño, bonito, feo, feliz, triste]
  demonstrative:
    examples: [este, esa, aquellos]
  possessive:
    examples: [mi, tu, su, nuestro, vuestro]
  numeral:
    examples: [dos, tercero, mil]
  interrogative_exclamative:
    examples: [qué, cuánto, cuál]
```

### Pronouns
```yaml
pronouns:
  subject:
    - yo
    - tu
    - vos
    - el
    - ella
    - usted
    - nosotros
    - nosotras
    - vosotros
    - vosotras
    - ellos
    - ellas
    - ustedes
  prepositional:
    - mi
    - ti
    - consigo
    - conmigo
    - contigo
    - si
  direct_object:
    - me
    - te
    - lo
    - la
    - nos
    - os
    - los
    - las
  indirect_object:
    - me
    - te
    - le
    - nos
    - os
    - les
    - se
  reflexive:
    - me
    - te
    - se
    - nos
    - os
  possessive_strong:
    - mio
    - tuyo
    - suyo
    - nuestro
    - vuestro
  demonstrative:
    - este
    - ese
    - aquel
    - esto
    - eso
    - aquello
  interrogative_exclamative:
    - que
    - quien
    - cual
    - cuanto
    - como
    - donde
    - cuando
  relative:
    - que
    - quien
    - cual
    - cuanto
    - donde
    - cuyo
  indefinite:
    - alguien
    - nadie
    - algo
    - nada
    - alguno
    - ninguno
    - todo
    - poco
    - mucho
    - varios
    - otro
    - cualquiera
  notes:
    - se_replaces_le_or_les_before_lo_la_los_las
    - reflexive_and_object_pronouns_can_attach_to_infinitives_gerunds_and_affirmative_commands
```

### Adverbs
```yaml
adverbs:
  place:
    - aqui
    - ahi
    - alli
    - delante
    - detras
    - arriba
    - abajo
    - cerca
    - lejos
    - encima
    - debajo
  time:
    - hoy
    - ayer
    - manana
    - ya
    - aun
    - todavia
    - pronto
    - tarde
    - recien
    - nunca
    - siempre
  manner:
    - bien
    - mal
    - regular
    - despacio
    - facilmente
    - rapidamente
  quantity:
    - muy
    - mas
    - poco
    - bastante
    - demasiado
    - mucho
    - algo
    - casi
    - tanto
  doubt:
    - tal_vez
    - quizas
    - a_lo_mejor
    - probablemente
    - posiblemente
  affirmation:
    - si
    - seguro
    - ciertamente
    - efectivamente
    - naturalmente
  negation:
    - no
    - tampoco
    - jamas
    - nunca
    - ni_siquiera
```

### Prepositions
```yaml
prepositions:
  simple:
    - a
    - ante
    - bajo
    - con
    - contra
    - de
    - desde
    - durante
    - en
    - entre
    - hacia
    - hasta
    - mediante
    - para
    - por
    - segun
    - sin
    - sobre
    - tras
    - versus
    - via
  literary_or_rare:
    - cabe
    - so
  common_prepositional_phrases:
    - acerca_de
    - al_lado_de
    - alrededor_de
    - antes_de
    - a_pesar_de
    - cerca_de
    - con_objeto_de
    - con_tal_de_que
    - debajo_de
    - delante_de
    - dentro_de
    - despues_de
    - detras_de
    - encima_de
    - en_cuanto_a
    - enfrente_de
    - frente_a
    - fuera_de
    - gracias_a
    - junto_a
    - lejos_de
    - por_culpa_de
    - respecto_a
    - a_fin_de
```

---

## 7) Ser vs estar

```yaml
ser_vs_estar:
  ser:
    uses:
      - identity
      - inherent_or_relatively_stable_characteristics
      - origin
      - profession
      - relationships
      - time_and_date
      - material
      - possession
    examples:
      - Yo soy de Peru.
      - Ella es medica.
      - Son las diez.
      - La mesa es de madera.
  estar:
    uses:
      - temporary_state
      - location
      - health_or_condition
      - emotional_state
      - ongoing_action_with_gerund
      - result_of_change
    examples:
      - Estoy cansado.
      - El libro esta en la mesa.
      - Estamos estudiando.
      - La puerta esta abierta.
  meaning_change_examples:
    - {ser_bueno: morally_good_or_good_at_something, estar_bueno: tasty_or_attractive_in_many_contexts}
    - {ser_verde: color_green, estar_verde: unripe_or_inexperienced}
    - {ser_listo: clever, estar_listo: ready}
    - {ser_malo: bad_person_or_quality, estar_malo: sick_or_in_bad_condition}
    - {ser_aburrido: boring, estar_aburrido: bored}
    - {ser_viejo: old, estar_viejo: look_old_or_worn_out}
```

---

## 8) Verb system: essential patterns

### Regular conjugation patterns
```yaml
regular_present_endings:
  ar: [o, as, a, amos, ais, an]
  er: [o, es, e, emos, eis, en]
  ir: [o, es, e, imos, is, en]

regular_preterite_endings:
  ar: [e, aste, o, amos, asteis, aron]
  er_ir: [i, iste, io, imos, isteis, ieron]

regular_imperfect_endings:
  ar: [aba, abas, aba, abamos, abais, aban]
  er_ir: [ia, ias, ia, iamos, iais, ian]

future_endings_added_to_infinitive:
  all_verbs: [e, as, a, emos, eis, an]

conditional_endings_added_to_infinitive:
  all_verbs: [ia, ias, ia, iamos, iais, ian]

present_subjunctive_endings:
  ar: [e, es, e, emos, eis, en]
  er_ir: [a, as, a, amos, ais, an]
```

### High-priority irregular verbs
```yaml
irregular_verbs_core:
  ser:
    infinitive: ser
    gerund: siendo
    participle: sido
    present: [soy, eres, es, somos, sois, son]
    preterite: [fui, fuiste, fue, fuimos, fuisteis, fueron]
    imperfect: [era, eras, era, eramos, erais, eran]
    future: [sere, seras, sera, seremos, sereis, seran]
    conditional: [seria, serias, seria, seriamos, seriais, serian]
  estar:
    infinitive: estar
    gerund: estando
    participle: estado
    present: [estoy, estas, esta, estamos, estais, estan]
    preterite: [estuve, estuviste, estuvo, estuvimos, estuvisteis, estuvieron]
    imperfect: [estaba, estabas, estaba, estabamos, estabais, estaban]
    future: [estare, estaras, estara, estaremos, estareis, estaran]
    conditional: [estaria, estarias, estaria, estariamos, estariais, estarian]
  ir:
    present: [voy, vas, va, vamos, vais, van]
    preterite: [fui, fuiste, fue, fuimos, fuisteis, fueron]
    imperfect: [iba, ibas, iba, ibamos, ibais, iban]
    gerund: yendo
  tener:
    present: [tengo, tienes, tiene, tenemos, teneis, tienen]
    preterite: [tuve, tuviste, tuvo, tuvimos, tuvisteis, tuvieron]
    future: [tendre, tendras, tendra, tendremos, tendreis, tendran]
    conditional: [tendria, tendrias, tendria, tendriamos, tendriais, tendrian]
  hacer:
    present: [hago, haces, hace, hacemos, haceis, hacen]
    preterite: [hice, hiciste, hizo, hicimos, hicisteis, hicieron]
    future: [hare, haras, hara, haremos, hareis, haran]
    conditional: [haria, harias, haria, hariamos, hariais, harian]
    participle: hecho
  decir:
    present: [digo, dices, dice, decimos, decis, dicen]
    future: [dire, diras, dira, diremos, direis, diran]
    conditional: [diria, dirias, diria, diriamos, diriais, dirian]
    gerund: diciendo
    participle: dicho
  poder:
    present_stem_change: puedo_puedes_puede_podemos_podeis_pueden
    gerund: pudiendo
  querer:
    present_stem_change: quiero_quieres_quiere_queremos_quereis_quieren
    preterite: [quise, quisiste, quiso, quisimos, quisisteis, quisieron]
  venir:
    present: [vengo, vienes, viene, venimos, venis, vienen]
    gerund: viniendo
  dormir:
    present_stem_change: duermo_duermes_duerme_dormimos_dormis_duermen
    gerund: durmiendo
  leer:
    gerund: leyendo
  ver:
    imperfect: [veia, veias, veia, veiamos, veiais, veian]
    participle: visto
```

### Compound tenses
```yaml
compound_tenses:
  present_perfect:
    formula: haber_present_plus_past_participle
    example: he_hablado
  pluperfect:
    formula: haber_imperfect_plus_past_participle
    example: habia_comido
  future_perfect:
    formula: haber_future_plus_past_participle
    example: habre_vivido
  conditional_perfect:
    formula: haber_conditional_plus_past_participle
    example: habria_estudiado
```

### Participles
```yaml
common_irregular_participles:
  - hecho
  - visto
  - dicho
  - vuelto
  - roto
  - puesto
  - resuelto
  - muerto
  - abierto
  - cubierto
  - frito
  - impreso
  - satisfecho
```

### Gerund and progressive structures
```yaml
gerund_structures:
  estar_plus_gerund:
    meaning: action_in_progress
    example: estoy_estudiando
  seguir_plus_gerund:
    meaning: continue_doing
    example: sigo_aprendiendo
  andar_plus_gerund:
    meaning: ongoing_repeated_action_often_colloquial
    example: anda_diciendo_mentiras
  ir_plus_gerund:
    meaning: gradual_change
    example: voy_mejorando
  llevar_plus_gerund:
    meaning: duration_up_to_now
    example: llevo_dos_anos_estudiando_espanol
  venir_plus_gerund:
    meaning: action_coming_from_the_past_and_continuing
    example: vengo_diciendote_esto_desde_ayer
  note:
    - progressive_forms_are_not_the_default_way_to_express_future
```

### Conditional
```yaml
conditional:
  uses:
    - politeness
    - hypothesis
    - consequence_in_conditional_sentences
    - speculation_about_past_with_conditional_perfect
  examples:
    - me_gustaria_ir
    - podrias_ayudarme
    - si_tuviera_tiempo_iria
    - si_hubiera_estudiado_habria_aprobado
```

### Subjunctive trigger map
```yaml
subjunctive:
  core_triggers:
    - desire
    - emotion
    - doubt
    - uncertainty
    - judgment
    - impersonal_evaluation
    - negated_belief
  common_patterns:
    - quiero_que_vengas
    - espero_que_llegue_a_tiempo
    - me_alegra_que_estes_aqui
    - dudo_que_sepa
    - no_creo_que_venga
    - es_importante_que_estudies
    - es_posible_que_llueva
  contrast_with_indicative:
    - creo_que_viene
    - se_que_vive_aqui
    - es_obvio_que_tiene_razon
  formation_note:
    - start_from_yo_form_drop_o_add_opposite_vowel_endings
```

---

## 9) Question framework

```yaml
question_words:
  que:
    meaning: what
    asks_about: thing_or_situation
  quien:
    meaning: who
    asks_about: person
  donde:
    meaning: where
    asks_about: place
  de_donde:
    meaning: where_from
    asks_about: origin
  adonde:
    meaning: where_to
    asks_about: destination
  cuando:
    meaning: when
    asks_about: time
  como:
    meaning: how
    asks_about: manner_or_state
  por_que:
    meaning: why
    asks_about: cause
  cual:
    meaning: which
    asks_about: selection_from_set
  cuanto:
    meaning: how_much_how_many
    asks_about: quantity
```

---

## 10) Frequency and time vocabulary

```yaml
time_core:
  units:
    - segundo
    - minuto
    - hora
    - dia
    - semana
    - mes
    - ano
    - siglo
  day_reference:
    - anteayer
    - ayer
    - hoy
    - manana
    - pasado_manana
  temporal_frames:
    - pasado
    - presente
    - futuro
  days_of_week:
    - lunes
    - martes
    - miercoles
    - jueves
    - viernes
    - sabado
    - domingo
  months:
    - enero
    - febrero
    - marzo
    - abril
    - mayo
    - junio
    - julio
    - agosto
    - septiembre
    - setiembre
    - octubre
    - noviembre
    - diciembre
  frequency:
    - {term: siempre, approx_percent: 100}
    - {term: casi_siempre, approx_percent: 95}
    - {term: a_menudo, approx_percent: 75}
    - {term: a_veces, approx_percent: 50}
    - {term: de_vez_en_cuando, approx_percent: 25}
    - {term: casi_nunca, approx_percent: 5}
    - {term: nunca, approx_percent: 0}
  notes:
    - spanish_allows_double_negation_in_standard_usage
```

---

## 11) Numbers

```yaml
numbers:
  basic:
    0: cero
    1: uno
    2: dos
    3: tres
    4: cuatro
    5: cinco
    6: seis
    7: siete
    8: ocho
    9: nueve
    10: diez
    11: once
    12: doce
    13: trece
    14: catorce
    15: quince
    16: dieciseis
    17: diecisiete
    18: dieciocho
    19: diecinueve
    20: veinte
  twenties:
    21: veintiuno
    22: veintidos
    23: veintitres
    24: veinticuatro
    25: veinticinco
    26: veintiseis
    27: veintisiete
    28: veintiocho
    29: veintinueve
  tens:
    30: treinta
    40: cuarenta
    50: cincuenta
    60: sesenta
    70: setenta
    80: ochenta
    90: noventa
    100: cien
  hundreds:
    200: doscientos
    300: trescientos
    400: cuatrocientos
    500: quinientos
    600: seiscientos
    700: setecientos
    800: ochocientos
    900: novecientos
  large_numbers:
    1000: mil
    10000: diez_mil
    100000: cien_mil
    1000000: un_millon
    1000000000: mil_millones_or_un_billon_depends_on_scale_and_context
  ordinals_common:
    1: primero
    2: segundo
    3: tercero
    4: cuarto
    5: quinto
    6: sexto
    7: septimo
    8: octavo
    9: noveno
    10: decimo
    11: undecimo
    12: duodecimo
    20: vigesimo
    30: trigesimo
  usage_domains:
    - age
    - dates
    - prices
    - time
    - phone_numbers
    - quantities
```

---

## 12) Thematic vocabulary bank

### Colors
```yaml
colors:
  - negro
  - blanco
  - gris
  - rojo
  - naranja
  - verde
  - amarillo
  - azul
  - celeste
  - morado
  - rosado
  - marron
  - dorado
  - plateado
```

### Direction and position
```yaml
direction_position:
  cardinal:
    - norte
    - sur
    - este
    - oeste
  relative:
    - enfrente
    - al_frente_de
    - delante
    - adelante
    - detras
    - atras
    - encima_de
    - sobre
    - debajo_de
    - dentro_de
    - fuera_de
    - entre
    - al_lado_de
    - arriba
    - abajo
    - izquierda
    - derecha
    - alrededor_de
    - en_el_centro_de
```

### Family and relationships
```yaml
family_relationships:
  nuclear:
    - madre
    - padre
    - mama
    - papa
    - hermano
    - hermana
    - hijo
    - hija
  extended:
    - abuelo
    - abuela
    - tio
    - tia
    - primo
    - prima
    - suegro
    - suegra
    - yerno
    - nuera
    - cunado
    - cunada
    - padrino
    - madrina
    - ahijado
    - ahijada
  relationship_status:
    - pareja
    - amistad
    - noviazgo
    - compromiso
    - boda
    - luna_de_miel
    - soltero
    - viudo
  relationship_actions:
    - enamorarse
    - romper
    - discutir
    - reconciliarse
    - llevarse_bien
    - llevarse_mal
```

### Food and meals
```yaml
food_meals:
  meals:
    - desayuno
    - almuerzo
    - cena
    - merienda
  meal_verbs:
    - desayunar
    - almorzar
    - cenar
    - merendar
  common_food_words:
    - agua
    - pan
    - leche
    - carne
    - pollo
    - queso
    - jamon
    - pizza
    - paella
    - frutas
    - verduras
```

### Fruits and vegetables
```yaml
fruits_vegetables_core:
  fruits:
    - manzana
    - naranja
    - platano
    - mango
    - pera
    - uva
  vegetables:
    - tomate
    - papa
    - cebolla
    - zanahoria
    - lechuga
```

### Animals
```yaml
animals_core:
  - perro
  - gato
  - caballo
  - pez
  - pajaro
  - vaca
  - oveja
  - mariposa
  - serpiente
  - delfin
```

### Geography and places
```yaml
geography_places:
  geopolitical:
    - continente
    - pais
    - capital
    - ciudad
    - pueblo
    - region
    - area
    - provincia
    - estado
    - distrito
    - comunidad
    - vecindario
  places_common:
    - casa
    - escuela
    - universidad
    - supermercado
    - mercado
    - restaurante
    - banco
    - farmacia
    - parque
    - plaza
    - aeropuerto
    - estacion
    - biblioteca
    - cine
    - playa
```

### Seasons, planets, languages
```yaml
other_topic_sets:
  seasons:
    - primavera
    - verano
    - otono
    - invierno
  planets:
    - sol
    - mercurio
    - venus
    - tierra
    - marte
    - jupiter
    - saturno
    - urano
    - neptuno
    - pluton
  languages:
    - espanol
    - ingles
    - italiano
    - frances
    - portugues
    - rumano
    - aleman
    - neerlandes
    - hebreo
    - arabe
    - ruso
    - griego
    - chino
    - japones
    - coreano
  related_terms:
    - idioma
    - lengua
    - dialecto
```

### Descriptive adjectives
```yaml
adjectives_core:
  size_shape:
    - pequeno
    - grande
    - bajo
    - alto
    - estrecho
    - ancho
  physical:
    - flaco
    - gordo
    - fuerte
    - debil
    - joven
    - viejo
    - vivo
    - muerto
  quality_state:
    - bueno
    - malo
    - claro
    - oscuro
    - limpio
    - sucio
    - nuevo
    - antiguo
    - especial
    - comun
    - disponible
    - ocupado
  speed_energy:
    - rapido
    - lento
    - energetico
    - cansado
    - despierto
    - dormido
  emotion_character:
    - valiente
    - temeroso
    - feliz
    - triste
    - calmado
    - nervioso
    - inteligente
    - bruto
  health:
    - saludable
    - enfermo
```

### Emotions and reactions
```yaml
emotions_reactions:
  emotional_states:
    - feliz
    - triste
    - apenado
    - deprimido
    - cansado
    - aburrido
    - preocupado
    - estresado
    - molesto
    - asombrado
    - decepcionado
    - aterrorizado
    - esperanzado
    - aliviado
    - desconfiado
    - asqueado
  reaction_phrases:
    - genial
    - que_alivio
    - que_pena
    - que_lastima
    - que_asco
    - que_raro
    - que_verguenza
    - me_da_igual
    - me_da_lo_mismo
    - no_pasa_nada
    - uf
    - vaya
    - andale
    - hijole
    - dios_mio
    - caramba
    - increible
    - ojala
    - menos_mal
    - me_encanta
```

### Daily routines
```yaml
daily_routines:
  - despertarse
  - levantarse
  - cepillarse_los_dientes
  - ducharse
  - vestirse
  - ponerse_la_ropa
  - quitarse_la_ropa
  - desayunar
  - almorzar
  - cenar
  - merendar
  - hacer_la_compra
  - sacar_la_basura
  - pasear_al_perro
  - descansar
  - planchar
  - tender_la_ropa
  - acostarse
  - quedarse_dormido
  - llegar_tarde
  - llegar_temprano
```

### Health and wellness
```yaml
health_wellness:
  symptoms_conditions:
    - fiebre
    - tos
    - gripe
    - alergia
    - infeccion
    - herida
  treatment_care:
    - enyesar
    - curar
    - punto
    - cita_medica
    - vacuna
    - tomar_la_presion
    - jarabe
    - gotas
    - vendas
    - pomada
  change_of_state:
    - desmayarse
    - mejorar
    - empeorar
    - en_reposo
```

### Workplace and business
```yaml
work_business:
  - contratar
  - despedir
  - renunciar
  - ascenso
  - jornada_laboral
  - currículum_vitae
  - solicitud
  - pasantia
  - practica
  - internado
  - sueldo
  - horario
  - hacer_horas_extras
  - capacitarse
  - liderazgo
  - beneficios
  - jubilarse
  - retirarse
  - emprendimiento
  - accion
  - acciones
  - invertir
  - bolsa_de_valores
  - presupuesto
```

### Travel and transport
```yaml
travel_transport:
  tickets_and_flight:
    - boleto
    - billete
    - pasaje
    - ida_y_vuelta
    - escala
    - asiento_de_ventanilla
    - asiento_de_pasillo
    - mostrador
    - aduanas
  movement:
    - despegar
    - aterrizar
    - hospedarse
    - hacer_turismo
    - sacar_fotos
    - cambiar_dinero
  road_navigation:
    - viaje_por_carretera
    - autopista
    - cruce
    - interseccion
    - semaforo
    - desvio
    - peaje
  lodging:
    - albergue
    - hostal
    - estancia
    - estadia
```

### Technology and online life
```yaml
technology_online:
  - contrasena
  - usuario
  - enlace
  - subir
  - cargar
  - descargar
  - bajar
  - adjuntar
  - pegar
  - copiar
  - dispositivo
  - almacenamiento_en_la_nube
  - mensaje_de_voz
  - videollamada
  - reproductor
```

### Classroom and language-learning vocabulary
```yaml
classroom_language:
  - tema
  - texto
  - sujeto
  - introduccion
  - parrafo
  - objeto
  - resumen
  - frase
  - predicado
  - ejemplo
  - oracion
  - mayuscula
  - entonacion
  - palabra
  - minuscula
  - traduccion
  - silaba
  - vocabulario
  - opinion
  - consonante
  - gramatica
  - conclusion
  - vocal
  - sinonimo
  - significado
  - letra
  - antonimo
```

### Connectors and filler words
```yaml
connectors_fillers:
  sequencing:
    - entonces
    - al_final
    - mientras_tanto
    - en_resumen
  clarification:
    - o_sea
    - es_decir
    - de_hecho
  contrast:
    - sin_embargo
    - no_obstante
    - aun_asi
    - mas_bien
    - con_todo
    - aunque
  discourse_management:
    - pues
    - en_fin
    - por_cierto
    - a_proposito
    - sobre_todo
    - por_lo_tanto
    - de_todas_formas
    - de_todas_maneras
    - segun
```

### Problems and solutions
```yaml
problems_solutions:
  problems:
    - esta_roto
    - esta_atascado
    - se_ha_apagado
    - no_funciona
    - he_perdido
    - se_ha_caido
    - me_equivoque
    - olvide_mi
  solutions:
    - arreglar
    - reparar
    - reemplazar
    - ajustar
    - restaurar
```

---

## 13) Sentence patterns for app prompts

```yaml
sentence_patterns:
  introductions:
    - Me llamo {name}.
    - Soy de {country_or_city}.
    - Mucho gusto.
  identity_and_origin:
    - Soy {nationality_or_profession}.
    - Somos de {place}.
  state_and_feelings:
    - Estoy {feeling}.
    - Estamos {state}.
  preferences:
    - Me gusta {noun_or_infinitive}.
    - Mi {thing} favorito es {item}.
  routines:
    - Siempre {verb_present}.
    - A veces {verb_present}.
  past_narration:
    - Ayer {verb_preterite}.
    - Cuando era nino, {verb_imperfect}.
  future:
    - Manana {verb_future}.
    - Voy a {infinitive}.
  conditional:
    - Si tuviera tiempo, {verb_conditional}.
  subjunctive:
    - Quiero que {subject} {verb_subjunctive}.
    - Es importante que {subject} {verb_subjunctive}.
  location:
    - El/La {object} esta {preposition} {place}.
  questions:
    - Donde esta {object}?
    - Cuanto cuesta {object}?
    - Como estas?
    - Que haces en tu tiempo libre?
```

---

## 14) Data-quality notes and likely corrections from source material

```yaml
data_quality_notes:
  corrected_forms:
    - docientos -> doscientos
    - million_or_millión -> millón
    - koreano -> coreano
    - setiembre_kept_but_marked_as_variant_of_septiembre
    - veintidos -> veintidós
    - veintitres -> veintitrés
    - veintiseis -> veintiséis
  pedagogical_notes:
    - many_uploaded_exercise_sheets_are_practice_material_not_clean_reference_data
    - some_files_mix_spanish_english_and_dutch_explanations; this_dataset_prioritizes_spanish-first_structure
    - several pages repeat conjugation tables; duplicates were merged
```

---

## 15) Recommended app tags

```yaml
recommended_tags:
  level_tags: [A1, A2, B1, B2, C1, C2]
  skill_tags: [reading, writing, listening, speaking, grammar, vocabulary, pronunciation]
  grammar_tags:
    - ser_vs_estar
    - present
    - preterite
    - imperfect
    - present_perfect
    - future
    - gerund
    - conditional
    - subjunctive
    - pronouns
    - prepositions
    - articles
    - adverbs
    - question_words
    - accentuation
    - punctuation
  topic_tags:
    - greetings
    - time
    - numbers
    - colors
    - family
    - food
    - travel
    - work
    - health
    - technology
    - emotions
    - geography
    - routines
```

---

## 16) Best next-step expansion ideas

```yaml
next_expansion_ideas:
  - add_example_sentence_for_each_lemma
  - add_cefr_level_per_entry
  - add_frequency_rank
  - add_audio_pronunciation_field
  - add_region_label_spain_latin_america_neutral
  - add_inflection_table_links_per_verb
  - add_false_friend_and_common_error_flags
  - add spaced_repetition_metadata
```

---

## 17) Minimal JSON-style schema recommendation

```yaml
recommended_schema:
  entry:
    id: string
    lemma: string
    type: vocab_or_grammar_or_pattern
    pos: noun_verb_adj_adv_pronoun_prep_expression_rule_pattern
    english: string_or_list
    theme: string
    subtheme: string
    level: A1_to_C2_or_multi
    forms: optional_object
    notes: optional_list
    examples: optional_list
    variants: optional_list
    tags: optional_list
```

---

## 18) Final app-ready summary

```yaml
app_ready_summary:
  dataset_strengths:
    - wide_foundation_from_A1_to_advanced_grammar
    - strong_coverage_of_core_tenses
    - useful_everyday_vocabulary
    - good_balance_of_reference_and_phrase-level_content
    - corrected_and_deduplicated_for_cleaner_ingestion
  limitations:
    - not_every_word_from_every_worksheet_is_included
    - some_source_material_had_nonstandard_spelling_or_mixed_language_explanations
    - advanced idiom coverage is selective rather than exhaustive
  recommended_primary_use:
    - vocabulary_bank
    - grammar_reference
    - flashcard_generation
    - prompt_generation
    - lesson_sequencing
    - quiz_generation
```
