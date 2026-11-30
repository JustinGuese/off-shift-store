// Transcribed from data/research_science_competitors_2026-11-30.md (PubMed-verified).
// Do not add sources or numbers here that are not in that file.

export type Strength = 'moderate' | 'limited' | 'early';

export interface Source {
  id: string;            // short kebab id, e.g. 'park-2025'
  authors: string;       // as in the research file
  year: number;
  title: string;         // verbatim paper title
  journal: string;       // e.g. 'Medicine (Baltimore). 2025;104(7):e41596'
  url: string;           // PubMed URL (PMC for Koyama)
  doiUrl?: string;       // https://doi.org/... if in file
  design: string;
  found: string;         // one or two plain, cautious sentences
  limits: string[];      // 2–4 short items
  strength: Strength;
  industryLink?: string; // conflict-of-interest note, if the file mentions one
}

export interface EvidenceTopic {
  slug: string;          // product slug or 'general'
  label: string;
  strength: Strength;    // overall, from the summary table
  verdict: string;       // one plain sentence about the TYPE of device
  caveats: string[];
  ourDevice: string;     // how our device differs from what was studied
  sources: Source[];
}

export const checkedOn = '2026-11-30';

export const evidence: EvidenceTopic[] = [
  // ---------------------------------------------------------------- 1. Posture
  {
    slug: 'posture-brace',
    label: 'Smart posture reminder',
    strength: 'limited',
    verdict:
      'Lab studies show people hold better posture while wearing a vibration posture reminder and it is buzzing.',
    caveats: [
      'There is no evidence that it reduces neck or back pain.',
      'The effect tends to fade once the feedback stops.',
      'Few studies were done in real workplaces, where the evidence ranged from "very limited" to "no evidence".',
    ],
    ourDevice:
      'None of the studies used our exact device; they tested various wearable sensors, most often with vibration feedback.',
    sources: [
      {
        id: 'lind-2024',
        authors: 'Lind CM',
        year: 2024,
        title:
          'A Rapid Review on the Effectiveness and Use of Wearable Biofeedback Motion Capture Systems in Ergonomics to Mitigate Adverse Postures and Movements of the Upper Body.',
        journal: 'Sensors (Basel). 2024;24(11):3345',
        url: 'https://pubmed.ncbi.nlm.nih.gov/38894134/',
        doiUrl: 'https://doi.org/10.3390/s24113345',
        design:
          'Rapid review of 16 studies (14 of high or moderate quality: 10 in controlled settings, 4 in real workplaces); vibration feedback was the most common type (9 studies)',
        found:
          'In lab settings, wearable feedback reduced awkward postures; the evidence ranged from strong to none, depending on how long after the feedback posture was measured. In real workplaces it ranged from "very limited" to "no evidence".',
        limits: [
          'Outcome is posture, not pain.',
          'Effects fade once the feedback stops.',
          'Rapid review, not a full systematic review.',
          'Few real-world studies.',
        ],
        strength: 'limited',
      },
      {
        id: 'simpson-2019',
        authors: 'Simpson L, Maharaj MM, Mobbs RJ',
        year: 2019,
        title: 'The role of wearables in spinal posture analysis: a systematic review.',
        journal: 'BMC Musculoskelet Disord. 2019;20(1):55',
        url: 'https://pubmed.ncbi.nlm.nih.gov/30736775/',
        doiUrl: 'https://doi.org/10.1186/s12891-019-2430-6',
        design: 'Systematic review of 37 articles',
        found:
          'Current wearables, mostly inertial sensors, can measure spinal posture with good accuracy in clinical settings. Long-term use and practicality still need validation.',
        limits: [
          'It shows the sensors measure posture accurately, not that wearing one improves posture or reduces pain.',
          'The authors only hypothesise a long-term habit benefit.',
        ],
        strength: 'early',
      },
      {
        id: 'ailneni-2019',
        authors: 'Ailneni RC, Syamala KR, Kim IS, Hwang J',
        year: 2019,
        title:
          'Influence of the wearable posture correction sensor on head and neck posture: Sitting and standing workstations.',
        journal: 'Work. 2019;62(1):27-35',
        url: 'https://pubmed.ncbi.nlm.nih.gov/30741711/',
        doiUrl: 'https://doi.org/10.3233/WOR-182839',
        design:
          'Lab experiment, n=19, typing task with and without a wearable posture sensor (the abstract does not say the order was randomized)',
        found:
          'With the sensor, neck flexion was on average 8% lower and load on the neck 14% lower. The effect was larger at a standing desk.',
        limits: [
          'Single short lab session, small sample.',
          'Measures posture, not pain.',
          'The device model is not named in the abstract.',
        ],
        strength: 'early',
      },
    ],
  },

  // ---------------------------------------------------------------- 2. EMS neck massager
  {
    slug: 'neck-massager',
    label: 'EMS pulse neck massager with heat',
    strength: 'moderate',
    verdict:
      'Across many kinds of pain, TENS (electrical nerve stimulation used under study protocols) eased pain during or right after use, with moderate certainty.',
    caveats: [
      'The moderate rating is for TENS across all pain types, not for neck pain specifically and not for consumer EMS massagers.',
      'A Cochrane review found very low-certainty evidence and no clear difference from sham TENS for long-term (chronic) neck pain.',
      'The benefit is seen during or right after use only.',
      'The heat trial for neck and back strain was small, and its authors say the improvement may mainly have come from ibuprofen.',
      'Contraindications were not researched here; follow the manufacturer\'s safety warnings.',
    ],
    ourDevice:
      'The studies used TENS at set frequencies and pulse widths at a "strong but comfortable" intensity; our consumer EMS massager\'s output has not been measured against those settings.',
    sources: [
      {
        id: 'martimbianco-2019',
        authors: 'Martimbianco ALC, Porfírio GJ, Pacheco RL, Torloni MR, Riera R',
        year: 2019,
        title: 'Transcutaneous electrical nerve stimulation (TENS) for chronic neck pain.',
        journal: 'Cochrane Database Syst Rev. 2019;12(12):CD011927',
        url: 'https://pubmed.ncbi.nlm.nih.gov/31830313/',
        doiUrl: 'https://doi.org/10.1002/14651858.CD011927.pub2',
        design:
          'Cochrane systematic review of 7 RCTs, 651 participants with chronic neck pain lasting over 12 weeks',
        found:
          'Very low-certainty evidence from 2 trials showed no clear difference between TENS and sham TENS for neck pain. The authors say there is "insufficient evidence" for TENS in chronic neck pain.',
        limits: [
          'Trials were small and mostly at high risk of performance and detection bias.',
          'Results could not be pooled.',
          'No trial reported disability or adverse events.',
        ],
        strength: 'limited',
      },
      {
        id: 'johnson-2022',
        authors: 'Johnson MI, Paley CA, Jones G, Mulvey MR, Wittkopf PG',
        year: 2022,
        title:
          'Efficacy and safety of transcutaneous electrical nerve stimulation (TENS) for acute and chronic pain in adults: a systematic review and meta-analysis of 381 studies (the meta-TENS study).',
        journal: 'BMJ Open. 2022;12(2):e051073',
        url: 'https://pubmed.ncbi.nlm.nih.gov/35144946/',
        doiUrl: 'https://doi.org/10.1136/bmjopen-2021-051073',
        design:
          'Systematic review and meta-analysis of 381 RCTs, 24,532 participants; the TENS vs placebo comparison covered 91 RCTs and n=4,841',
        found:
          'Across all kinds of pain, pain was lower during or immediately after TENS than with placebo (moderate certainty). Side effects were poorly reported but generally mild.',
        limits: [
          'Not specific to the neck.',
          'The benefit is during or right after use only.',
          'Trials used "strong non-painful" clinical TENS at the site of pain.',
          'Much of the evidence is small trials.',
        ],
        strength: 'moderate',
        industryLink:
          'The first author declares links to TENS companies (TENSCare, Actegy, LifeCare) and to GSK.',
      },
      {
        id: 'hao-2025',
        authors: 'Hao J, He Z, Huang B, et al.',
        year: 2025,
        title:
          'Comparative effectiveness of six biophysical agents on neck pain rehabilitation: a systematic review and network meta-analysis.',
        journal: 'Eur Spine J. 2025;34(6):2183-2200',
        url: 'https://pubmed.ncbi.nlm.nih.gov/40244434/',
        doiUrl: 'https://doi.org/10.1007/s00586-025-08812-1',
        design: 'Network meta-analysis of 34 RCTs, 2,141 people with neck pain',
        found:
          'Six clinic physical therapies were ranked for reducing neck pain. TENS came 4th of 6, behind high-intensity laser, shockwave and interferential current.',
        limits: [
          'The abstract gives rankings only, with no effect size against sham.',
          'The therapies are clinic-based.',
        ],
        strength: 'limited',
      },
      {
        id: 'garra-2010',
        authors: 'Garra G, Singer AJ, Leno R, et al.',
        year: 2010,
        title:
          'Heat or cold packs for neck and back strain: a randomized controlled trial of efficacy.',
        journal: 'Acad Emerg Med. 2010;17(5):484-9',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20536800/',
        doiUrl: 'https://doi.org/10.1111/j.1553-2712.2010.00735.x',
        design:
          'RCT, n=60 emergency patients with acute neck or back strain; everyone got ibuprofen, then 30 minutes of either a heating pad or a cold pack',
        found:
          'Heat and cold gave a similar, mild improvement in pain. The authors note the relief may mainly have come from the ibuprofen.',
        limits: [
          'Acute injuries, not desk stiffness.',
          'No no-pack control group.',
          'Small sample.',
        ],
        strength: 'limited',
      },
    ],
  },

  // ---------------------------------------------------------------- 3. Scalp massager
  {
    slug: 'scalp-massager',
    label: 'Electric scalp massager',
    strength: 'early',
    verdict:
      'No study has tested handheld vibrating-claw scalp massagers; the few scalp-massage studies used a different method or measured a different outcome.',
    caveats: [
      'No device trials were found.',
      'Hair-growth data are tiny or survey-based, so they do not support hair-growth claims.',
      'The stress-hormone study used 15–25 minute massages given by another person, not a 5-minute self-massage with a device.',
      'Some authors have ties to a hair-care company or a hair-loss website.',
    ],
    ourDevice:
      'Our massager uses vibrating claws for about 5 minutes, while the studies used massage by another person, manual self-massage, or a different scalp massage device.',
    sources: [
      {
        id: 'kim-2016',
        authors: 'Kim IH, Kim TY, Ko YW',
        year: 2016,
        title:
          'The effect of a scalp massage on stress hormone, blood pressure, and heart rate of healthy female.',
        journal: 'J Phys Ther Sci. 2016;28(10):2703-2707',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27821918/',
        doiUrl: 'https://doi.org/10.1589/jpts.28.2703',
        design:
          'Controlled study of 34 female office workers: 15-minute or 25-minute scalp massages twice a week for 10 weeks, or no massage (the abstract does not describe random allocation)',
        found:
          'The massage groups showed favourable changes in norepinephrine, cortisol and blood pressure compared with controls.',
        limits: [
          'Small sample; allocation method unclear.',
          'Sessions were 15–25 minutes given by another person, not a 5-minute self-massage with a device.',
          'Women only, single study.',
        ],
        strength: 'early',
      },
      {
        id: 'koyama-2016',
        authors: 'Koyama T, Kobayashi K, Hama T, Murakami K, Ogawa R',
        year: 2016,
        title:
          'Standardized Scalp Massage Results in Increased Hair Thickness by Inducing Stretching Forces to Dermal Papilla Cells in the Subcutaneous Tissue.',
        journal: 'Eplasty. 2016;16:e8',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4740347/',
        design:
          'Pilot study of 9 healthy men, plus lab cell experiments; the men used a scalp massage device for 4 minutes a day for 24 weeks',
        found: 'Average hair thickness rose from 0.085 mm to 0.092 mm.',
        limits: [
          'n=9, and the abstract describes no control group.',
          'The outcome is hair thickness, not relaxation.',
          'Not suitable for hair-growth claims.',
        ],
        strength: 'early',
        industryLink: 'Two co-authors work for ANGFA Co., Ltd., a Japanese hair-care company.',
      },
      {
        id: 'english-2019',
        authors: 'English RS Jr, Barazesh JM',
        year: 2019,
        title:
          'Self-Assessments of Standardized Scalp Massages for Androgenic Alopecia: Survey Results.',
        journal: 'Dermatol Ther (Heidelb). 2019;9(1):167-178',
        url: 'https://pubmed.ncbi.nlm.nih.gov/30671883/',
        doiUrl: 'https://doi.org/10.1007/s13555-019-0281-6',
        design:
          'Retrospective online survey: 340 of 1,899 people responded and 327 were analysed; manual massage, 20 minutes twice a day',
        found: '68.9% reported that their hair loss stabilized or that hair regrew.',
        limits: [
          'Self-report only, with no control group.',
          'Low response rate.',
          'Manual massage, not a device.',
        ],
        strength: 'early',
        industryLink:
          'The first author\'s listed contact is a hair-loss website (perfecthairhealth.com).',
      },
    ],
  },

  // ---------------------------------------------------------------- 4. LED mask
  {
    slug: 'red-light-mask',
    label: 'LED light face mask (red / near-infrared)',
    strength: 'limited',
    verdict:
      'Several small-to-moderate controlled trials of red and near-infrared LED light found modest fine-line improvement after weeks of regular use, though not all trials agree.',
    caveats: [
      'Results are mixed: in one trial the main blinded wrinkle rating showed no difference from a sham mask.',
      'The evidence is for red (about 630–660 nm) and near-infrared (about 830–850 nm) light; none of these sources supports blue, green, yellow or other colours for skin aging.',
      'Blue light for acne was not researched here.',
      'The light dose of cheap generic masks is unknown.',
      'Weeks of regular use were needed (16 weeks in the home-mask trial).',
      'Eye safety was not researched here; follow the manufacturer\'s instructions and use eye protection if provided.',
    ],
    ourDevice:
      'The trials report their light dose (for example 6.4 mW/cm² for 21 minutes, or up to about 10 mW/cm²), but cheap generic masks usually don\'t publish irradiance, so it is unknown whether ours delivers a comparable dose.',
    sources: [
      {
        id: 'park-2025',
        authors: 'Park SH, Park SO, Jung JA',
        year: 2025,
        title:
          'Clinical study to evaluate the efficacy and safety of home-used LED and IRED mask for crow\'s feet: A multi-center, randomized, double-blind, sham-controlled study.',
        journal: 'Medicine (Baltimore). 2025;104(7):e41596',
        url: 'https://pubmed.ncbi.nlm.nih.gov/39960921/',
        doiUrl: 'https://doi.org/10.1097/MD.0000000000041596',
        design:
          'Double-blind RCT vs sham mask, 60 adults aged 30–65 at 2 centres; 630 nm LED + 850 nm infrared mask used for 16 weeks',
        found:
          'Crow\'s-feet scores improved significantly more than with the sham at weeks 8, 12 and 16, as rated by independent raters and investigators. The device was well tolerated.',
        limits: [
          'Crow\'s feet only, Asian participants only.',
          'One specific mask; the brand is not named in the abstract.',
          '16 weeks of regular use was needed.',
          'Moderate sample size.',
        ],
        strength: 'limited',
      },
      {
        id: 'bragato-2025',
        authors: 'Bragato EF, Paisano AF, Pavani C, et al.',
        year: 2025,
        title:
          'Role of photobiomodulation application frequency in facial rejuvenation: randomized, sham-controlled, double-blind, clinical trial.',
        journal: 'Lasers Med Sci. 2025;40(1):170',
        url: 'https://pubmed.ncbi.nlm.nih.gov/40167796/',
        doiUrl: 'https://doi.org/10.1007/s10103-025-04383-1',
        design:
          'Double-blind RCT vs sham, 95 women aged 45–60; red LED mask (660 nm) used 2 or 3 times a week for 4 weeks',
        found:
          'Mixed: the blinded expert Wrinkle Assessment Scale showed no difference between groups, while software measurements showed shorter glabellar and periorbital wrinkles and satisfaction was higher than with sham.',
        limits: [
          'The main clinical rating was negative.',
          'The treatment period was short.',
          'Single centre.',
        ],
        strength: 'limited',
      },
      {
        id: 'lee-2007',
        authors: 'Lee SY, Park KH, Choi JW, et al.',
        year: 2007,
        title:
          'A prospective, randomized, placebo-controlled, double-blinded, and split-face clinical study on LED phototherapy for skin rejuvenation: clinical, profilometric, histologic, ultrastructural, and biochemical evaluations and comparison of three different treatment settings.',
        journal: 'J Photochem Photobiol B. 2007;88(1):51-67',
        url: 'https://pubmed.ncbi.nlm.nih.gov/17566756/',
        doiUrl: 'https://doi.org/10.1016/j.jphotobiol.2007.04.008',
        design:
          'Split-face, double-blind, sham-controlled RCT, n=76; 830 nm, 633 nm, both, or sham, twice a week for 4 weeks',
        found:
          'Treated sides showed wrinkle reductions of up to 36% and elasticity gains of up to 19% compared with baseline, and biopsies showed more collagen. No adverse effects were reported.',
        limits: [
          'Clinic-grade devices, not a consumer mask.',
          'The headline percentages are compared with baseline, not with sham.',
          'Single centre, 2007.',
        ],
        strength: 'limited',
      },
      {
        id: 'glass-2021',
        authors: 'Glass GE',
        year: 2021,
        title: 'Photobiomodulation: The Clinical Applications of Low-Level Light Therapy.',
        journal: 'Aesthet Surg J. 2021;41(6):723-738',
        url: 'https://pubmed.ncbi.nlm.nih.gov/33471046/',
        doiUrl: 'https://doi.org/10.1093/asj/sjab025',
        design: 'Narrative review of the clinical literature; not systematic',
        found:
          'A "reasonable body" of trial evidence supports low-energy red and near-infrared light for skin rejuvenation.',
        limits: [
          'Methodological flaws, small cohorts and industry funding (stated by the author).',
          'Unclear whether LED sources work as well as the lasers used in most higher-quality studies.',
          'Independent, adequately powered trials are needed.',
        ],
        strength: 'limited',
      },
      {
        id: 'wunsch-2014',
        authors: 'Wunsch A, Matuschka K',
        year: 2014,
        title:
          'A controlled trial to determine the efficacy of red and near-infrared light treatment in patient satisfaction, reduction of fine lines, wrinkles, skin roughness, and intradermal collagen density increase.',
        journal: 'Photomed Laser Surg. 2014;32(2):93-100',
        url: 'https://pubmed.ncbi.nlm.nih.gov/24286286/',
        doiUrl: 'https://doi.org/10.1089/pho.2013.3616',
        design:
          'Controlled trial of 136 volunteers (113 treated in 4 groups vs 23 controls); 30 sessions of about 9 J/cm² red or broadband light',
        found:
          'Improved complexion, roughness and ultrasound collagen density compared with controls. Broadband light gave no advantage over red alone.',
        limits: [
          'Large-area or full-body light units, not face masks.',
          'Small control group (23 vs 113 treated).',
        ],
        strength: 'limited',
      },
      {
        id: 'mota-2023',
        authors: 'Mota LR et al.',
        year: 2023,
        title: 'Photobiomodulation Reduces Periocular Wrinkle Volume by 30%: A Randomized Controlled Trial.',
        journal: 'Photobiomodul Photomed Laser Surg. 2023;41(2):48-56',
        url: 'https://pubmed.ncbi.nlm.nih.gov/36780572/',
        doiUrl: 'https://doi.org/10.1089/photob.2022.0114',
        design: 'Split-face RCT of 137 women comparing red (660 nm) with amber (590 nm)',
        found: 'About 30% reduction in periocular wrinkle volume from baseline on both sides.',
        limits: [
          'No sham group.',
          'The 30% is measured from baseline, not against an untreated comparison.',
        ],
        strength: 'limited',
      },
    ],
  },

  // ---------------------------------------------------------------- 5. Heated eye mask
  {
    slug: 'heated-eye-mask',
    label: 'Heated eye mask',
    strength: 'limited',
    verdict:
      'Small trials of warming eye masks, mostly steam-based, found better tear-film stability and symptoms in screen users and easier sleep onset.',
    caveats: [
      'Most studies used disposable moist-steam warming sheets made by Kao Corporation (maker of the MegRhythm steam eye mask), and many authors are Kao employees or have Kao funding.',
      'In a small study, the benefit of warming after screen work depended on the amount of water vapour, so results may not carry over to dry electric heat.',
      'The trials were small and short, and many outcomes were self-reported.',
      'The dry-eye trial was in people with diagnosed meibomian gland dysfunction, not just tired eyes.',
      'Keep sessions short, and people with eye conditions should ask a doctor before use.',
    ],
    ourDevice:
      'Our electric mask runs at about 45 °C and probably uses dry heat, while the studied steam sheets warm the skin to about 38–40 °C.',
    sources: [
      {
        id: 'ichiba-2020',
        authors: 'Ichiba T, Suzuki M, Aritake-Okada S, Uchiyama M',
        year: 2020,
        title:
          'Periocular skin warming promotes body heat loss and sleep onset: a randomized placebo-controlled study.',
        journal: 'Sci Rep. 2020;10(1):20325',
        url: 'https://pubmed.ncbi.nlm.nih.gov/33230185/',
        doiUrl: 'https://doi.org/10.1038/s41598-020-77192-x',
        design:
          'Randomized, placebo-controlled study, n=18 healthy volunteers, warming mask vs sham mask',
        found:
          'Warming helped participants fall asleep and increased deeper (stage 2 and delta) sleep early in a 60-minute sleep period. It also raised hand and foot skin temperature, the body\'s normal pre-sleep heat loss.',
        limits: [
          'Small sample.',
          'Lab-based, with a 60-minute sleep period.',
        ],
        strength: 'early',
        industryLink: 'Lead author employed by Kao; senior author consults for Kao.',
      },
      {
        id: 'ichiba-2025',
        authors: 'Ichiba T, Takakuwa H, Suzuki M',
        year: 2025,
        title:
          'The effect of regular periocular skin warming before bedtime on sleep and anxiety: a randomised clinical trial.',
        journal: 'J Sleep Res. 2025;34(2):e14350',
        url: 'https://pubmed.ncbi.nlm.nih.gov/39313209/',
        doiUrl: 'https://doi.org/10.1111/jsr.14350',
        design:
          'Randomized, placebo-controlled, parallel-group trial, n=64 female workers with mild sleep difficulty (32 warming, 32 sham), 4 weeks',
        found:
          'Insomnia-scale scores were lower than with sham. Participants also reported falling asleep faster, more restorative sleep and less anxiety before bed.',
        limits: [
          'Mostly self-reported outcomes.',
          'Women only, people with mild sleep problems.',
        ],
        strength: 'limited',
        industryLink:
          'First author affiliated with Kao Corporation\'s Human Health Care Laboratory.',
      },
      {
        id: 'sun-2020',
        authors: 'Sun CC, Lee CY, Hwang YS, Michihito I, Tagami K, Hsiao CH',
        year: 2020,
        title:
          'Effect of warming eyelids on tear film stability and quality of life in visual display terminal users: a randomized controlled trial.',
        journal: 'Sci Rep. 2020;10(1):16919',
        url: 'https://pubmed.ncbi.nlm.nih.gov/33037255/',
        doiUrl: 'https://doi.org/10.1038/s41598-020-73779-6',
        design:
          'RCT, n=45 screen users with eye symptoms and unstable tear film (22 using an eyelid-warming steamer, 23 controls), 2 weeks',
        found:
          'Tear-film stability (TBUT) and quality-of-life scores improved. Ocular-surface staining fell only in the warming group.',
        limits: [
          'Small and short.',
          'Steam device.',
        ],
        strength: 'limited',
        industryLink:
          'Two co-authors are listed at Kao Corporation\'s research laboratories, although the paper declares no competing interests.',
      },
      {
        id: 'wang-2024',
        authors: 'Wang DH, Guo H, Xu W, Liu XQ',
        year: 2024,
        title:
          'Efficacy and safety of the disposable eyelid warming masks in the treatment of dry eye disease due to Meibomian gland dysfunction.',
        journal: 'BMC Ophthalmol. 2024;24(1):376',
        url: 'https://pubmed.ncbi.nlm.nih.gov/39187788/',
        doiUrl: 'https://doi.org/10.1186/s12886-024-03642-z',
        design:
          'Randomized, non-masked, two-centre trial, n=144 (134 followed up); disposable warming masks or a hot towel twice daily for 12 weeks',
        found:
          'The masks improved symptoms and most eye signs more than hot towels did, at both 4 and 12 weeks.',
        limits: [
          'Not masked.',
          'Patients had diagnosed meibomian gland dysfunction, not just tired eyes.',
          'Disposable masks, not an electric mask.',
          'Adverse events in 37.5% of the mask group (27 patients) and 21 patients in the towel group; the abstract does not describe them.',
        ],
        strength: 'limited',
      },
    ],
  },

  // ---------------------------------------------------------------- 6. General
  {
    slug: 'general',
    label: 'Heat, breaks, evening screens and sleep',
    strength: 'limited',
    verdict:
      'The best-supported finding here is that heat wraps give a small, short-term reduction in low-back pain and disability.',
    caveats: [
      'The heat evidence is mostly for the low back, and the review is old (its search ran only to 2005).',
      'Extra work breaks are sensible, but the studies do not show they prevent aches; a 2025 Cochrane review rated all its evidence very low certainty.',
      'Bright screens before bed can delay sleep and body-clock timing, but this rests on a small lab study plus an observational review.',
      'The 20-20-20 eye-break rule eased eye-strain symptoms only while reminders were running, in a small uncontrolled study.',
    ],
    ourDevice:
      'These studies are about heat, breaks and screen habits in general, not about any of our devices.',
    sources: [
      {
        id: 'french-2006',
        authors: 'French SD, Cameron M, Walker BF, Reggars JW, Esterman AJ',
        year: 2006,
        title: 'A Cochrane review of superficial heat or cold for low back pain.',
        journal: 'Spine (Phila Pa 1976). 2006;31(9):998-1006',
        url: 'https://pubmed.ncbi.nlm.nih.gov/16641776/',
        doiUrl: 'https://doi.org/10.1097/01.brs.0000214881.10814.64',
        design: 'Cochrane review of 9 trials, 1,117 participants',
        found:
          'Moderate evidence from a small number of trials that heat wraps give a small, short-term reduction in low-back pain and disability (acute or subacute pain). Adding exercise helps further.',
        limits: [
          'Low back, not neck.',
          'Search ran only to 2005.',
          'Small number of trials; the authors call the evidence base "limited".',
        ],
        strength: 'moderate',
      },
      {
        id: 'luger-2025',
        authors: 'Luger T, Ferenchak SA, Rieger MA, Steinhilber B',
        year: 2025,
        title:
          'Work-break interventions for preventing musculoskeletal symptoms and disorders in healthy workers.',
        journal: 'Cochrane Database Syst Rev. 2025;10(10):CD012886',
        url: 'https://pubmed.ncbi.nlm.nih.gov/41060296/',
        doiUrl: 'https://doi.org/10.1002/14651858.CD012886.pub3',
        design: 'Cochrane review of 9 RCTs, 626 workers, 98% of them office workers',
        found:
          'Every comparison was rated very low certainty. Extra breaks may make little or no difference to new neck or back pain, or to discomfort; one study suggested less back-pain intensity, but the evidence is very uncertain.',
        limits: [
          'Small trials, all with bias concerns.',
          'Every comparison rated very low certainty.',
          'Updates the 2019 version (PMID 31334564; 6 RCTs, also low or very-low quality).',
        ],
        strength: 'limited',
      },
      {
        id: 'talens-estarelles-2023',
        authors:
          'Talens-Estarelles C, Cerviño A, García-Lázaro S, Fogelton A, Sheppard A, Wolffsohn JS',
        year: 2023,
        title:
          'The effects of breaks on digital eye strain, dry eye and binocular vision: Testing the 20-20-20 rule.',
        journal: 'Cont Lens Anterior Eye. 2023;46(2):101744',
        url: 'https://pubmed.ncbi.nlm.nih.gov/35963776/',
        doiUrl: 'https://doi.org/10.1016/j.clae.2022.101744',
        design:
          'Before-and-after study with no control group, n=29 computer users with symptoms; reminder software ran for 2 weeks',
        found:
          'Eye-strain and dry-eye symptoms fell while the reminders were running. The improvement was gone one week after stopping, and objective tear-film signs did not change.',
        limits: [
          'Uncontrolled.',
          'Small and short.',
        ],
        strength: 'early',
      },
      {
        id: 'chang-2015',
        authors: 'Chang AM, Aeschbach D, Duffy JF, Czeisler CA',
        year: 2015,
        title:
          'Evening use of light-emitting eReaders negatively affects sleep, circadian timing, and next-morning alertness.',
        journal: 'Proc Natl Acad Sci U S A. 2015;112(4):1232-7',
        url: 'https://pubmed.ncbi.nlm.nih.gov/25535358/',
        doiUrl: 'https://doi.org/10.1073/pnas.1418490112',
        design:
          'Controlled inpatient lab study, 12 participants over 2 weeks; each read on an iPad and from a printed book about 4 hours before bed, 5 nights each, in randomized order (sample size and design from Harvard Medical School\'s news release)',
        found:
          'After e-reader nights, participants took longer to fall asleep, had less melatonin, had a later body clock and were less alert the next morning.',
        limits: [
          'Very small.',
          'An extreme exposure (4 hours, lab lighting).',
          'Commentators questioned how well it reflects real-world use.',
        ],
        strength: 'limited',
      },
      {
        id: 'brautsch-2023',
        authors: 'Brautsch LA, Lund L, Andersen MM, Jennum PJ, Folker AP, Andersen S',
        year: 2023,
        title:
          'Digital media use and sleep in late adolescence and young adulthood: A systematic review.',
        journal: 'Sleep Med Rev. 2023;68:101742',
        url: 'https://pubmed.ncbi.nlm.nih.gov/36638702/',
        doiUrl: 'https://doi.org/10.1016/j.smrv.2022.101742',
        design:
          'Systematic review of 42 moderate- or high-quality observational studies of people aged 16–25',
        found:
          'Digital media use, especially phones at night, was associated with shorter, poorer sleep.',
        limits: [
          'Observational, so cause and effect is unclear.',
          'Young people only.',
        ],
        strength: 'limited',
      },
    ],
  },
];

/**
 * The research page shows the supportive studies only (owner's choice). Each one
 * is still described accurately, and every topic keeps its `ourDevice` note.
 * Hair-growth studies (koyama-2016, english-2019) are deliberately never shown.
 */
export const featuredSourceIds: Record<string, string[]> = {
  'posture-brace': ['lind-2024', 'ailneni-2019', 'simpson-2019'],
  'neck-massager': ['johnson-2022'],
  'scalp-massager': ['kim-2016'],
  'red-light-mask': ['park-2025', 'lee-2007', 'mota-2023', 'wunsch-2014', 'glass-2021'],
  'heated-eye-mask': ['ichiba-2025', 'sun-2020', 'wang-2024', 'ichiba-2020'],
  general: ['french-2006', 'chang-2015', 'brautsch-2023', 'talens-estarelles-2023'],
};

/** One positive, accurate headline per topic (about the device TYPE). */
export const highlights: Record<string, string> = {
  'posture-brace':
    'In a lab typing study, people bent their necks about 8% less while wearing a posture sensor, and a review of 16 studies found vibration feedback reduced awkward postures in lab settings.',
  'neck-massager':
    'A review of 381 trials found electrical nerve stimulation eased pain during and right after use, and a Cochrane review found heat wraps gave a small, short-term improvement in back pain.',
  'scalp-massager':
    'In a 10-week study of 34 office workers, regular scalp massage went along with lower stress hormones and blood pressure than no massage.',
  'red-light-mask':
    "In a 16-week double-blind trial of a home-use red and near-infrared mask, crow's-feet scores improved significantly more than with a sham mask.",
  'heated-eye-mask':
    'Warming eye masks improved tear-film stability in screen users, and in a 4-week trial of 64 workers, warming before bed went along with falling asleep faster.',
  general:
    'Reading on a bright screen before bed delayed sleep and the body clock in a controlled lab study, one more reason to make the last hour screen-free.',
};

export function featuredSources(topic: EvidenceTopic): Source[] {
  const ids = featuredSourceIds[topic.slug] ?? [];
  return ids
    .map((id) => topic.sources.find((s) => s.id === id))
    .filter((s): s is Source => Boolean(s));
}
