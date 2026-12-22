import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { IMAGES } from '../config/images';
import './EducationPage.css';

const CRAFT_CHAPTERS = [
  {
    id: 'ghee',
    tabLabel: 'Bilona Ghee',
    eyebrow: 'Method 01 · Cultured Curd Churning',
    title: 'Why the Bilona method takes patience',
    image: IMAGES.products.ghee.gallery[1],
    imageAlt: 'Grainy golden bilona cow ghee in a stoneware bowl with brass spoon',
    caption: 'Natural granulation forms when cultured butter is clarified slowly over gentle heat.',
    summary:
      'Authentic bilona ghee begins with whole native cow milk cultured into curd, churned gently in both directions to separate white butter (makkhan), and slowly simmered until pure golden milk fat remains.',
    comparison: [
      {
        label: 'Starting base',
        traditional: 'Whole milk cultured naturally into curd before churning.',
        shortcut: 'Cream separated directly from milk with high-speed centrifuges.',
      },
      {
        label: 'Clarification heat',
        traditional: 'Slow, gentle simmering that preserves nutty aroma and grainy texture.',
        shortcut: 'Rapid high-temperature industrial processing prioritizing yield.',
      },
      {
        label: 'Additives & colour',
        traditional: 'Zero synthetic colour, flavour essence, or starch thickeners.',
        shortcut: 'Sometimes blended with cheaper vegetable fats or colouring agents.',
      },
    ],
    goodLooksLike:
      'Warm golden hue that shifts gently across seasons, clean nutty aroma when warmed, and distinct soft granules (danedar texture) at ambient temperature.',
  },
  {
    id: 'oils',
    tabLabel: 'Wood-Pressed Oils',
    eyebrow: 'Method 02 · Cold Chekku Extraction',
    title: 'What happens when seeds are pressed without heat',
    image: IMAGES.products.gingellyOil.gallery[2],
    imageAlt: 'Golden cold-pressed oil poured gently into a stoneware dish',
    caption: 'Unrefined wood-pressed oil retains its natural colour, aroma, and quiet richness.',
    summary:
      'Traditional wood-pressing (chekku / kachi ghani) crushes cleaned seeds at slow rotations and ambient temperatures. Because the oil is never heated aggressively or washed with chemical solvents, its natural flavour and plant compounds stay intact.',
    comparison: [
      {
        label: 'Extraction process',
        traditional: 'Single slow mechanical press at room temperature.',
        shortcut: 'High-heat expellers and chemical solvent extraction (hexane).',
      },
      {
        label: 'Filtration',
        traditional: 'Naturally gravity-settled and cloth-filtered without bleaching.',
        shortcut: 'Refined, bleached, and deodorised to strip colour and natural scent.',
      },
      {
        label: 'Culinary behaviour',
        traditional: 'Distinct seed aroma; modest quantity delivers full flavour.',
        shortcut: 'Neutral, stripped oil that often feels heavier in everyday cooking.',
      },
    ],
    goodLooksLike:
      'Rich natural amber tone, unmistakable clean seed fragrance on opening, and subtle natural sediment at the bottle base showing unrefined settling.',
  },
  {
    id: 'spices',
    tabLabel: 'Slow-Ground Spices',
    eyebrow: 'Method 03 · Low-Heat Small-Batch Milling',
    title: 'Protecting volatile oils inside whole spices',
    image: IMAGES.products.turmeric.gallery[1],
    imageAlt: 'Finely ground golden Erode turmeric in a ceramic bowl beside whole dried roots',
    caption: 'Sun-cured whole rhizomes milled slowly keep their natural volatile oils intact.',
    summary:
      'Spices owe their fragrance and warmth to delicate essential oils. Industrial high-speed pulverizers generate intense friction heat that burns off aroma before the spice ever reaches a jar. Slow, low-heat grinding keeps the spice vivid and potent.',
    comparison: [
      {
        label: 'Raw material',
        traditional: 'Single-origin mature whole roots and pods cleaned before milling.',
        shortcut: 'Mixed low-grade lots, spent husks, or starch fillers added for weight.',
      },
      {
        label: 'Grinding temperature',
        traditional: 'Slow low-temperature milling to protect natural essential oils.',
        shortcut: 'High-RPM friction grinders that scorch volatile aromatics.',
      },
      {
        label: 'Colour authenticity',
        traditional: 'Natural earthy ochre and deep red directly from the crop.',
        shortcut: 'Synthetic dyes (such as metanil yellow or red dyes) used to mask dull lots.',
      },
    ],
    goodLooksLike:
      'Deep, grounded natural colour (never neon bright), immediate fresh-root aroma when opened, and strong culinary potency using smaller pinches.',
  },
];

const HOME_PURITY_TESTS = [
  {
    id: 'turmeric-water',
    number: 'Test 01',
    category: 'Spices',
    staple: 'Turmeric Powder',
    checksFor: 'Artificial dyes (such as metanil yellow)',
    method:
      'Sprinkle one teaspoon of turmeric powder gently into a glass of room-temperature water without vigorous stirring, and observe for a minute.',
    pureResult:
      'Pure turmeric settles gradually to the bottom while tinting the water a soft, muted pale yellow.',
    redFlag:
      'Water turning an intensely bright, neon yellow-orange streak almost instantly signals added synthetic colour.',
  },
  {
    id: 'ghee-iodine',
    number: 'Test 02',
    category: 'Ghee',
    staple: 'Desi Cow Ghee',
    checksFor: 'Added starch (mashed potato or sweet potato solids)',
    method:
      'Place half a teaspoon of melted ghee in a clean glass bowl, add 2–3 drops of standard tincture of iodine, and watch for a minute.',
    pureResult:
      'The iodine drops keep their natural reddish-brown shade with no dark colour shift.',
    redFlag:
      'A blue or blue-black colour change points to starch adulterants blended in for artificial thickness.',
  },
  {
    id: 'oil-paper',
    number: 'Test 03',
    category: 'Oils',
    staple: 'Wood-Pressed Cooking Oils',
    checksFor: 'Mineral oil residue & unrefined chill behaviour',
    method:
      'Place a small drop of oil on plain white blotting or filter paper and leave it undisturbed for 24 hours. Separately, chill a small spoonful in the refrigerator.',
    pureResult:
      'Pure edible oil sets cleanly without heavy dark grease rings, and unrefined oils naturally cloud or thicken lightly when chilled.',
    redFlag:
      'A persistent, heavy translucent stain that never fades or an oily chemical smell can indicate mineral oil adulteration.',
  },
  {
    id: 'chilli-water',
    number: 'Test 04',
    category: 'Spices',
    staple: 'Red Chilli Powder',
    checksFor: 'Artificial red dyes, brick powder, or sand',
    method:
      'Sprinkle a teaspoon of chilli powder across the surface of a glass of plain water and let it rest undisturbed.',
    pureResult:
      'Genuine chilli descends steadily without leaving vivid water-soluble dye streaks or gritty sediment.',
    redFlag:
      'Immediate bright red dye trails or heavy gritty particles collecting at the glass base signal dye or brick-dust fillers.',
  },
  {
    id: 'cumin-palm',
    number: 'Test 05',
    category: 'Spices',
    staple: 'Whole Cumin Seeds',
    checksFor: 'Surface colour coating or artificial dusting',
    method:
      'Place a small pinch of whole cumin seeds in your palm and rub them firmly between both hands for several seconds.',
    pureResult:
      'Clean, natural seeds release warm earthy aroma without staining your palms.',
    redFlag:
      'Dark greenish, charcoal, or brownish dusty pigment rubbing off onto your skin suggests surface colouring.',
  },
];

const TEST_FILTERS = ['All', 'Ghee', 'Oils', 'Spices'];

const NATURAL_SIGNS = [
  {
    num: '01',
    title: 'Seasonal colour shifts are normal',
    body: 'Unbleached spices and grass-fed dairy never look identical all year round. Mild shifts in golden tone between harvests indicate real agricultural produce rather than standardised synthetic dyes.',
  },
  {
    num: '02',
    title: 'Granulation & light sediment',
    body: 'Traditional bilona ghee forms soft crystals in cool weather and turns fluid in warm rooms. Unrefined wood-pressed oil may show fine natural seed settling at the bottom of the glass.',
  },
  {
    num: '03',
    title: 'Careful storage preserves purity',
    body: 'Because pure pantry staples contain no chemical preservatives or anti-caking agents, always use a dry spoon and store glass jars tightly sealed away from direct sunlight and stove steam.',
  },
];

export default function EducationPage() {
  const [activeCraftId, setActiveCraftId] = useState(CRAFT_CHAPTERS[0].id);
  const [activeFilter, setActiveFilter] = useState('All');

  const activeCraft =
    CRAFT_CHAPTERS.find((c) => c.id === activeCraftId) || CRAFT_CHAPTERS[0];

  const visibleTests =
    activeFilter === 'All'
      ? HOME_PURITY_TESTS
      : HOME_PURITY_TESTS.filter((t) => t.category === activeFilter);

  return (
    <div className="page-enter">
      {/* Chapter 0: Editorial Masthead & Guide Index */}
      <section className="edu-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Education</span>
          </nav>

          <div className="edu-hero__grid">
            <div>
              <span className="eyebrow">Food Literacy · Kitchen Guide</span>
              <h1 className="edu-hero__title">
                Know how real food is made — and how to test it at home.
              </h1>
              <p className="edu-hero__lead">
                Honest pantry staples should stand up to simple scrutiny, not hide behind
                claims. This guide brings together traditional preparation fundamentals,
                what genuine purity looks like, and practical FSSAI-aligned checks you
                can try in your own kitchen on any jar.
              </p>
            </div>

            <nav className="edu-index" aria-label="Guide sections">
              <p className="edu-index__heading">Inside this guide</p>
              <a href="#craft-methods" className="edu-index__item">
                <span className="edu-index__num tabular-nums">01</span>
                <span>Traditional Craft vs. Shortcuts</span>
                <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </a>
              <a href="#home-purity-tests" className="edu-index__item">
                <span className="edu-index__num tabular-nums">02</span>
                <span>At-Home Kitchen Purity Checks</span>
                <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </a>
              <a href="#natural-signs" className="edu-index__item">
                <span className="edu-index__num tabular-nums">03</span>
                <span>Natural Variations &amp; Storage</span>
                <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </nav>
          </div>
        </div>
      </section>

      {/* Chapter 1: Interactive Craft Methods Editorial Spread */}
      <section
        id="craft-methods"
        className="section section-surface edu-craft"
        aria-labelledby="edu-craft-heading"
      >
        <div className="container">
          <div className="edu-section-top">
            <div>
              <span className="eyebrow">01 · Preparation &amp; Craft</span>
              <h2 id="edu-craft-heading" className="section-title">
                Why the method changes everything
              </h2>
            </div>

            <div className="edu-tabs" role="tablist" aria-label="Pantry craft categories">
              {CRAFT_CHAPTERS.map((chapter) => {
                const isActive = chapter.id === activeCraft.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`edu-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveCraftId(chapter.id)}
                  >
                    {chapter.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="edu-craft-spread" role="tabpanel">
            <figure className="edu-craft-spread__media">
              <img
                src={activeCraft.image}
                alt={activeCraft.imageAlt}
                className="edu-craft-spread__img"
              />
              <figcaption className="edu-craft-spread__caption">
                {activeCraft.caption}
              </figcaption>
            </figure>

            <div className="edu-craft-spread__content">
              <span className="eyebrow">{activeCraft.eyebrow}</span>
              <h3 className="edu-craft-spread__title">{activeCraft.title}</h3>
              <p className="edu-craft-spread__summary">{activeCraft.summary}</p>

              <div className="edu-compare" aria-label="Traditional craft compared to industrial shortcuts">
                <div className="edu-compare__head" aria-hidden="true">
                  <span>Aspect</span>
                  <span>Traditional Craft</span>
                  <span>Industrial Shortcut</span>
                </div>
                {activeCraft.comparison.map((row) => (
                  <div key={row.label} className="edu-compare__row">
                    <span className="edu-compare__label">{row.label}</span>
                    <span className="edu-compare__good">{row.traditional}</span>
                    <span className="edu-compare__shortcut">{row.shortcut}</span>
                  </div>
                ))}
              </div>

              <div className="edu-good-note">
                <h4 className="edu-good-note__heading">What good looks like</h4>
                <p>{activeCraft.goodLooksLike}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 2: Filterable At-Home Purity Tests */}
      <section
        id="home-purity-tests"
        className="section section-warm edu-tests"
        aria-labelledby="edu-tests-heading"
      >
        <div className="container">
          <div className="edu-section-top">
            <div>
              <span className="eyebrow">02 · Kitchen Verification</span>
              <h2 id="edu-tests-heading" className="section-title">
                Simple two-minute purity checks at home
              </h2>
              <p className="section-subtitle">
                Adapted from FSSAI rapid kitchen screening guidance — try these on any
                spice, oil, or ghee jar in your pantry.
              </p>
            </div>

            <div className="edu-filters" role="group" aria-label="Filter purity tests by category">
              {TEST_FILTERS.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`edu-filter-btn ${activeFilter === category ? 'is-active' : ''}`}
                  onClick={() => setActiveFilter(category)}
                  aria-pressed={activeFilter === category}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="edu-tests-grid">
            {visibleTests.map((test) => (
              <article key={test.id} className="edu-test-card">
                <div className="edu-test-card__top">
                  <span className="edu-test-card__num tabular-nums">{test.number}</span>
                  <span className="edu-test-card__cat">{test.category}</span>
                </div>

                <h3 className="edu-test-card__title">{test.staple}</h3>
                <p className="edu-test-card__checks">
                  <strong>Screens for:</strong> {test.checksFor}
                </p>

                <div className="edu-test-card__step">
                  <span className="edu-test-card__label">How to test</span>
                  <p>{test.method}</p>
                </div>

                <div className="edu-test-card__outcomes">
                  <div className="edu-outcome edu-outcome--pure">
                    <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden="true" />
                    <div>
                      <span>Pure sign</span>
                      <p>{test.pureResult}</p>
                    </div>
                  </div>

                  <div className="edu-outcome edu-outcome--flag">
                    <AlertCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                    <div>
                      <span>Watch out for</span>
                      <p>{test.redFlag}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="edu-tests-footnote">
            Note on home screening: Quick kitchen tests reliably flag common visual,
            starch, and synthetic dye adulterants. Detecting complex blended fats or
            trace chemical solvents requires accredited laboratory analysis.
          </p>
        </div>
      </section>

      {/* Chapter 3: Reading Natural Signs & Care */}
      <section
        id="natural-signs"
        className="section edu-signs"
        aria-labelledby="edu-signs-heading"
      >
        <div className="container">
          <div className="section-header-centered">
            <span className="eyebrow">03 · Living Ingredients</span>
            <h2 id="edu-signs-heading" className="section-title">
              Understanding natural variations &amp; storage
            </h2>
          </div>

          <div className="edu-signs__grid">
            {NATURAL_SIGNS.map((item) => (
              <div key={item.num} className="edu-sign-card">
                <span className="edu-sign-card__num tabular-nums">{item.num}</span>
                <h3 className="edu-sign-card__title">{item.title}</h3>
                <p className="edu-sign-card__body">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="section section-surface edu-cta" aria-label="Explore products">
        <div className="container-narrow edu-cta__inner">
          <span className="eyebrow">Taste the Difference</span>
          <h2 className="section-title">
            Honest everyday essentials, ready for your kitchen
          </h2>
          <p className="edu-cta__text">
            Explore our small-batch bilona ghee, wood-pressed gingelly oil, and
            slow-ground Erode turmeric — or write to us if you have any ingredient
            questions.
          </p>
          <div className="edu-cta__actions">
            <Link to="/shop" className="btn btn-primary">
              <span>Explore Shop</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link to="/contact" className="btn btn-secondary">
              Ask a Question
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
