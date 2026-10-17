import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:3000';
const DB_PATH = path.join(process.cwd(), 'data', 'db.json');
const BACKUP_PATH = path.join(process.cwd(), 'data', 'db.backup-regression.json');

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeHtmlText(html) {
  return html.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

async function runRegressionSuite() {
  console.log('================================================================');
  console.log('  IBAD ULLAH TECH - COMPLETE ADMIN-TO-PUBLIC SYNC REGRESSION');
  console.log('================================================================\n');

  // 1. Create a pristine pre-test backup
  if (fs.existsSync(DB_PATH)) {
    fs.copyFileSync(DB_PATH, BACKUP_PATH);
    console.log('[Setup] Created pristine backup at data/db.backup-regression.json');
  }

  let cookieHeader = '';

  try {
    // ----------------------------------------------------
    // TEST 1: Unauthorized access check
    // ----------------------------------------------------
    console.log('\n[Step 1] Testing unauthorized mutation rejection...');
    const unauthRes = await fetch(`${BASE_URL}/api/content/hero`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Unauthorized Modification' }),
    });

    if (unauthRes.status === 401) {
      console.log('  PASS: Unauthorized request rejected with HTTP 401.');
    } else {
      throw new Error(`Expected HTTP 401 for unauthorized PUT, got ${unauthRes.status}`);
    }

    // ----------------------------------------------------
    // TEST 2: Admin Login
    // ----------------------------------------------------
    console.log('\n[Step 2] Authenticating as admin...');
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ibadullahse@gmail.com',
        password: 'Ibadse@0987654',
      }),
    });

    if (!loginRes.ok) {
      throw new Error(`Login failed with HTTP ${loginRes.status}`);
    }

    const setCookie = loginRes.headers.get('set-cookie');
    const match = setCookie ? setCookie.match(/admin_token=([^;]+)/) : null;
    if (!match) {
      throw new Error('admin_token cookie missing from login response');
    }

    cookieHeader = `admin_token=${match[1]}`;
    const authHeaders = {
      'Content-Type': 'application/json',
      Cookie: cookieHeader,
    };
    console.log('  PASS: Admin authenticated. Valid JWT session cookie acquired.');

    // ----------------------------------------------------
    // TEST 3: Hero Heading Update
    // ----------------------------------------------------
    console.log('\n[Step 3] Changing Hero Heading in Admin & Verifying Public Website...');
    const uniqueHeroTitle = `Engineering High Velocity Digital Systems [TEST-${Date.now()}]`;

    const heroGetRes = await fetch(`${BASE_URL}/api/content/hero`);
    const heroGetData = await heroGetRes.json();
    const originalHero = heroGetData.data || {};

    const heroPutRes = await fetch(`${BASE_URL}/api/content/hero`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        ...originalHero,
        title: uniqueHeroTitle,
      }),
    });

    if (!heroPutRes.ok) {
      throw new Error(`Hero PUT failed with HTTP ${heroPutRes.status}`);
    }
    const heroPutJson = await heroPutRes.json();
    if (heroPutJson.data.title !== uniqueHeroTitle) {
      throw new Error(`Hero API returned title mismatch: ${heroPutJson.data.title}`);
    }
    console.log('  PASS: API returned updated Hero title:', uniqueHeroTitle);

    await sleep(250);
    const homeRes1 = await fetch(`${BASE_URL}/`);
    const homeHtml1 = normalizeHtmlText(await homeRes1.text());

    if (homeHtml1.includes(uniqueHeroTitle)) {
      console.log('  PASS: Public homepage HTML contains the updated Hero title in the DOM!');
    } else {
      throw new Error('FAIL: Updated hero title NOT found in public homepage HTML!');
    }

    // ----------------------------------------------------
    // TEST 4: Logo / Brand Settings Update
    // ----------------------------------------------------
    console.log('\n[Step 4] Updating Brand Logo & Business Name in Admin...');
    const settingsGetRes = await fetch(`${BASE_URL}/api/content/settings`);
    const originalSettings = (await settingsGetRes.json()).data || {};

    const uniqueLogoUrl = `/uploads/custom_brand_logo_${Date.now()}.png`;
    const uniqueBusinessName = `IBAD TECH VENTURES [${Date.now()}]`;

    const settingsPutRes = await fetch(`${BASE_URL}/api/content/settings`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        ...originalSettings,
        businessName: uniqueBusinessName,
        logo: uniqueLogoUrl,
      }),
    });

    if (!settingsPutRes.ok) throw new Error(`Settings PUT failed: ${settingsPutRes.status}`);
    console.log('  PASS: API returned updated settings with custom logo:', uniqueLogoUrl);

    await sleep(250);
    const homeRes2 = await fetch(`${BASE_URL}/`);
    const homeHtml2 = normalizeHtmlText(await homeRes2.text());

    if (homeHtml2.includes(uniqueLogoUrl) && homeHtml2.includes(uniqueBusinessName)) {
      console.log('  PASS: Public navigation and footer rendered updated logo URL and business name!');
    } else {
      throw new Error('FAIL: Updated logo or business name missing from public homepage!');
    }

    // ----------------------------------------------------
    // TEST 5: About Section Bio Update
    // ----------------------------------------------------
    console.log('\n[Step 5] Updating About Bio in Admin...');
    const aboutGetRes = await fetch(`${BASE_URL}/api/content/about`);
    const originalAbout = (await aboutGetRes.json()).data || {};

    const uniqueBio = `Full-stack engineer and Air University undergraduate researcher specializing in high-performance cloud applications and distributed databases. [BIO-TEST-${Date.now()}]`;

    const aboutPutRes = await fetch(`${BASE_URL}/api/content/about`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        ...originalAbout,
        bio: uniqueBio,
      }),
    });

    if (!aboutPutRes.ok) throw new Error(`About PUT failed: ${aboutPutRes.status}`);
    console.log('  PASS: API returned updated About bio');

    await sleep(250);
    const homeResAbout = await fetch(`${BASE_URL}/`);
    const homeHtmlAbout = normalizeHtmlText(await homeResAbout.text());

    if (homeHtmlAbout.includes(uniqueBio)) {
      console.log('  PASS: Public About section rendered the newly edited biography!');
    } else {
      throw new Error('FAIL: Updated biography missing from public homepage About section!');
    }

    // ----------------------------------------------------
    // TEST 6: Project Creation, Homepage & Detail Page Verification
    // ----------------------------------------------------
    console.log('\n[Step 6] Creating New Project in Admin & Verifying Public Pages...');
    const uniqueProjectTitle = `Cloud Orchestration Platform [TEST-${Date.now()}]`;
    const uniqueSlug = `cloud-orchestrator-${Date.now()}`;

    const newProjectPayload = {
      title: uniqueProjectTitle,
      slug: uniqueSlug,
      category: 'Custom Software',
      status: 'Live Platform',
      tagline: 'Enterprise orchestration system with dynamic load shedding.',
      description: 'Engineered an automated cloud scaling orchestrator with dynamic load shedding and PostgreSQL auditing.',
      features: ['Automated scaling', 'Row-level security', 'Real-time telemetry'],
      tags: ['Next.js', 'PostgreSQL', 'Docker'],
      image: '/Meta.png',
      published: true,
    };

    const projectPostRes = await fetch(`${BASE_URL}/api/content/projects`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(newProjectPayload),
    });

    if (!projectPostRes.ok) throw new Error(`Project POST failed: ${projectPostRes.status}`);
    console.log('  PASS: API created project with unique slug:', uniqueSlug);

    await sleep(250);
    const homeRes3 = await fetch(`${BASE_URL}/`);
    const homeHtml3 = normalizeHtmlText(await homeRes3.text());

    if (homeHtml3.includes(uniqueProjectTitle)) {
      console.log('  PASS: New project rendered on public homepage project showcase!');
    } else {
      throw new Error('FAIL: New project NOT visible in public homepage HTML!');
    }

    const detailRes = await fetch(`${BASE_URL}/project/${uniqueSlug}`);
    if (detailRes.status === 200) {
      const detailHtml = normalizeHtmlText(await detailRes.text());
      if (detailHtml.includes(uniqueProjectTitle)) {
        console.log(`  PASS: Dynamic project detail page (/project/${uniqueSlug}) rendered correctly!`);
      } else {
        throw new Error('FAIL: Project detail page HTML missing project title');
      }
    } else {
      throw new Error(`Project detail page returned HTTP ${detailRes.status}`);
    }

    // ----------------------------------------------------
    // TEST 7: Service Price Update
    // ----------------------------------------------------
    console.log('\n[Step 7] Updating Service Price in Admin...');
    const servicesGetRes = await fetch(`${BASE_URL}/api/content/services`);
    const servicesList = (await servicesGetRes.json()).data || [];
    const firstService = servicesList[0];

    const uniquePrice = `PKR 195,000 / $700 USD [TEST-${Date.now()}]`;
    const servicePutRes = await fetch(`${BASE_URL}/api/content/services`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        ...firstService,
        price: uniquePrice,
      }),
    });

    if (!servicePutRes.ok) throw new Error(`Service PUT failed: ${servicePutRes.status}`);
    console.log('  PASS: API updated service price to:', uniquePrice);

    await sleep(250);
    const homeRes4 = await fetch(`${BASE_URL}/`);
    const homeHtml4 = normalizeHtmlText(await homeRes4.text());

    if (homeHtml4.includes(uniquePrice)) {
      console.log('  PASS: Public homepage rendered updated service price badge!');
    } else {
      throw new Error('FAIL: Service price NOT found in public homepage HTML!');
    }

    // ----------------------------------------------------
    // TEST 8: Theme Color & Section Visibility Toggle
    // ----------------------------------------------------
    console.log('\n[Step 8] Updating Theme Color & Section Visibility...');
    const themeGetRes = await fetch(`${BASE_URL}/api/content/theme`);
    const originalTheme = (await themeGetRes.json()).data || {};

    const uniqueColor = '#10B981'; // Emerald test color
    const themePutRes = await fetch(`${BASE_URL}/api/content/theme`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        ...originalTheme,
        primaryColor: uniqueColor,
        sectionVisibility: {
          ...originalTheme.sectionVisibility,
          testimonials: true, // Enable testimonials
        },
      }),
    });

    if (!themePutRes.ok) throw new Error(`Theme PUT failed: ${themePutRes.status}`);
    console.log('  PASS: Theme primaryColor updated to #10B981 & testimonials enabled.');

    await sleep(250);
    const homeRes5 = await fetch(`${BASE_URL}/`);
    const homeHtml5 = normalizeHtmlText(await homeRes5.text());

    if (homeHtml5.includes('--cobalt: #10B981') || homeHtml5.includes('#10B981')) {
      console.log('  PASS: Public CSS variable --cobalt updated to #10B981!');
    } else {
      throw new Error('FAIL: Updated primaryColor not reflected in public CSS variables!');
    }

    if (homeHtml5.includes('id="testimonials"')) {
      console.log('  PASS: Testimonials section dynamically appeared on the public website!');
    } else {
      throw new Error('FAIL: Testimonials section did not appear when enabled!');
    }

    // ----------------------------------------------------
    // TEST 9: Disk Storage Verification
    // ----------------------------------------------------
    console.log('\n[Step 9] Verifying persistence in data/db.json on disk...');
    const diskContent = fs.readFileSync(DB_PATH, 'utf-8');
    const diskJson = JSON.parse(diskContent);

    if (diskJson.hero.title === uniqueHeroTitle && diskJson.settings.logo === uniqueLogoUrl) {
      console.log('  PASS: data/db.json on disk contains the exact saved values!');
    } else {
      throw new Error('FAIL: data/db.json on disk does not match saved values!');
    }

    console.log('\n================================================================');
    console.log('  SUCCESS: ALL 9 REGRESSION TEST PHASES PASSED WITH FLYING COLORS!');
    console.log('================================================================');
  } finally {
    // ----------------------------------------------------
    // CLEANUP & RESTORATION
    // ----------------------------------------------------
    console.log('\n[Cleanup] Restoring original database from pre-test backup...');
    if (fs.existsSync(BACKUP_PATH)) {
      fs.copyFileSync(BACKUP_PATH, DB_PATH);
      fs.unlinkSync(BACKUP_PATH);
      console.log('[Cleanup] Restored original data/db.json file.');
    }

    // Trigger one final revalidation to leave public site clean
    if (cookieHeader) {
      const getRes = await fetch(`${BASE_URL}/api/content/all`);
      if (getRes.ok) {
        const fullDb = (await getRes.json()).data;
        await fetch(`${BASE_URL}/api/content/hero`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
          body: JSON.stringify(fullDb.hero),
        });
      }
    }
    console.log('[Cleanup] System fully verified and restored to original state.\n');
  }
}

runRegressionSuite().catch((err) => {
  console.error('\nREGRESSION TEST FAILED:', err);
  process.exit(1);
});
