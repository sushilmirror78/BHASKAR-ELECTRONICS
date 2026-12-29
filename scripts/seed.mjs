import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Lightweight .env.local loader (no extra dependency needed)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(process.cwd(), ".env.local"));
loadEnvFile(path.join(process.cwd(), ".env"));

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("ERROR: MONGODB_URI is not set. Please configure .env.local first.");
  process.exit(1);
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_NAME = process.env.ADMIN_NAME || "Virendra Bhaskar";

const DEFAULT_SETTINGS = {
  key: "main",
  businessName: "BHASKAR ELECTRONICS",
  ownerName: "Virendra Bhaskar",
  category: "Electronics – LED/LCD TV Repairing & Servicing",
  primaryPhone: "8120914422",
  secondaryPhone: "7024489915",
  whatsappNumber: "918120914422",
  whatsappMessage:
    "Hello BHASKAR ELECTRONICS, I need assistance with my TV repair. Please contact me.",
  email: "Bhaskarviru27@gmail.com",
  address:
    "Main Road, Jhuniapara, In Front of Gayatri Mandir, Near HDFC Bank, District Kanker, Chhattisgarh – 494334, India.",
  shortAddress: "Main Road, Jhuniapara, Kanker, Chhattisgarh – 494334",
  mapsQuery:
    "Bhaskar Electronics Main Road Jhuniapara Gayatri Mandir HDFC Bank Kanker Chhattisgarh 494334",
  announcementText:
    "Professional LED, LCD, 4K, 8K & OLED TV Repair & Servicing in Kanker",
  heroHeading: "Expert LED & LCD TV Repair Services",
  heroSubheading:
    "Professional Television Repairing & Servicing Solutions You Can Trust.",
  heroDescription:
    "From motherboard and power supply repairs to advanced display replacement and panel bonding, BHASKAR ELECTRONICS provides comprehensive television repair solutions.",
  footerDescription:
    "Professional LED/LCD TV repairing, motherboard & power supply servicing, display replacement, panel bonding, and monitor repairing in Kanker, Chhattisgarh.",
  aboutIntro:
    "BHASKAR ELECTRONICS is a dedicated television and electronics repair workshop serving Kanker and surrounding areas in Chhattisgarh. We focus on dependable component-level diagnostics and practical repair solutions for modern televisions and monitors.",
  ownerBio:
    "Led by Virendra Bhaskar, BHASKAR ELECTRONICS approaches every television repair with systematic troubleshooting, clear communication, and careful handling of delicate internal circuitry and display panels.",
  serviceHours: "Contact us for current workshop timings & drop-off assistance",
};

const DEFAULT_SERVICES = [
  {
    slug: "led-lcd-tv-repairing",
    title: "LED/LCD TV Repairing",
    shortDescription:
      "Complete troubleshooting and component-level repair for LED and LCD televisions across major brands.",
    detailedDescription:
      "Our core workshop service covers comprehensive diagnostics and servicing for LED and LCD televisions. Whether your TV has no display, sound-only output, intermittent shutdowns, or backlight failure, we inspect the internal power, main board, T-Con, and backlight stages carefully to determine the right repair path.",
    icon: "Tv",
    imageUrl: "/images/hero-tv-repair.jpg",
    commonProblems: [
      "TV not turning on or stuck on standby light",
      "Sound working with black or dim screen",
      "Flickering image, ghosting, or distorted colors",
      "TV automatically turning off after a few minutes",
      "LED backlight strip failure or dark patches",
    ],
    order: 1,
    isActive: true,
  },
  {
    slug: "power-supply-repair",
    title: "Power Supply Repair",
    shortDescription:
      "Fault finding and repair for TV SMPS power boards, voltage drops, surge damage, and dead-set issues.",
    detailedDescription:
      "The power supply board (SMPS) is often the first stage affected by voltage fluctuations and power surges. We diagnose faulty capacitors, MOSFETs, diodes, PWM controllers, and backlight driver circuits to restore stable power delivery to your television.",
    icon: "Zap",
    imageUrl: "/images/hero-tv-repair.jpg",
    commonProblems: [
      "Completely dead TV with no standby indicator",
      "Blinking standby LED or clicking relay sound",
      "Power surge or lightning damage to the SMPS board",
      "TV shuts down when brightness increases",
      "Burnt smell or swollen capacitors on power board",
    ],
    order: 2,
    isActive: true,
  },
  {
    slug: "motherboard-repair",
    title: "Motherboard Repair",
    shortDescription:
      "Precision main board troubleshooting for HDMI faults, boot loops, audio loss, and processor issues.",
    detailedDescription:
      "Modern TV motherboards handle video processing, smart OS functions, audio amplification, and input connectivity. We inspect and service faulty main boards, damaged HDMI/USB ports, regulator ICs, and signal paths to bring reliable performance back to your set.",
    icon: "Cpu",
    imageUrl: "/images/panel-bonding.jpg",
    commonProblems: [
      "No signal on HDMI, AV, or USB input ports",
      "TV stuck on brand logo or rebooting repeatedly",
      "No audio output despite clear picture",
      "Unresponsive remote sensor or keypad buttons",
      "Shorted voltage regulators on the main board",
    ],
    order: 3,
    isActive: true,
  },
  {
    slug: "software-problem-solutions",
    title: "Software Problem Solutions",
    shortDescription:
      "Firmware recovery, smart TV OS troubleshooting, boot-loop fixes, and eMMC/flash memory servicing.",
    detailedDescription:
      "Smart LED TVs frequently encounter software corruption, failed updates, slow menus, or endless restart loops. We assist with firmware diagnosis, software recovery, board-level flash memory servicing, and configuration checks so your TV operates smoothly again.",
    icon: "Code2",
    imageUrl: "/images/about-workshop.jpg",
    commonProblems: [
      "Smart TV hanging on the startup logo",
      "Repeated restarts after a software update",
      "Apps crashing or refusing to launch",
      "Inverted display or wrong panel mapping settings",
      "Corrupted system memory or unresponsive UI",
    ],
    order: 4,
    isActive: true,
  },
  {
    slug: "monitor-repairing",
    title: "Monitor Repairing",
    shortDescription:
      "Dependable servicing for desktop LCD/LED monitors, power faults, display defects, and input port issues.",
    detailedDescription:
      "Beyond home televisions, BHASKAR ELECTRONICS services desktop computer monitors for home, office, and commercial setups. From internal power adapter faults to flickering screens and damaged display inputs, we provide practical repair assistance.",
    icon: "Monitor",
    imageUrl: "/images/about-workshop.jpg",
    commonProblems: [
      "Monitor power LED blinks with no image",
      "Screen goes blank shortly after turning on",
      "Vertical or horizontal lines on the display",
      "Damaged HDMI, DisplayPort, or VGA connector",
      "Dim screen or uneven backlight brightness",
    ],
    order: 5,
    isActive: true,
  },
  {
    slug: "plasma-tv-repairing",
    title: "Plasma TV Repairing",
    shortDescription:
      "Specialized diagnostics for Plasma TV power boards, Y-SUS/Z-SUS sustain modules, and buffer faults.",
    detailedDescription:
      "Plasma televisions use distinct high-voltage sustain circuitry that differs significantly from LED/LCD models. We diagnose common Plasma faults across power boards, Y-sustain, Z-sustain, and buffer boards to determine feasible repair options.",
    icon: "Layers",
    imageUrl: "/images/hero-tv-repair.jpg",
    commonProblems: [
      "Clicking sound with no screen illumination",
      "Vertical black bars or thick colored bands",
      "Half-screen display or blinking picture",
      "Power board or sustain board failure",
      "No picture while sound remains normal",
    ],
    order: 6,
    isActive: true,
  },
  {
    slug: "4k-8k-oled-tv-services",
    title: "4K, 8K & OLED TV Services",
    shortDescription:
      "Careful diagnostics and advanced servicing for high-resolution 4K, 8K, QLED, and OLED televisions.",
    detailedDescription:
      "Large-format 4K, 8K, and OLED televisions require ESD-safe handling and careful board-level inspection. We provide methodical troubleshooting for main boards, power modules, T-Con assemblies, and display-related complaints on modern ultra-HD sets.",
    icon: "Sparkles",
    imageUrl: "/images/about-workshop.jpg",
    commonProblems: [
      "No display or standby blink code errors",
      "Double image, color distortion, or line faults",
      "Smart OS freezing on high-resolution models",
      "Power supply or main board surge faults",
      "Panel cable and T-Con synchronization issues",
    ],
    order: 7,
    isActive: true,
  },
  {
    slug: "new-display-installation",
    title: "New Display Installation",
    shortDescription:
      "Clean, accurate replacement and fitting of new compatible LED/LCD display panels for damaged TVs.",
    detailedDescription:
      "When an existing television panel suffers severe physical breakage or irreparable internal damage, installing a compatible replacement display is often the right path. We carefully verify compatibility, fit the new panel cleanly, check optical alignment, and test full image output.",
    icon: "Maximize2",
    imageUrl: "/images/about-workshop.jpg",
    commonProblems: [
      "Cracked or shattered TV display screen",
      "Black ink spots spreading across the panel",
      "Severe impact damage with spiderweb lines",
      "Compatible panel sourcing & alignment check",
      "Frame fitting, backlight inspection, and testing",
    ],
    order: 8,
    isActive: true,
  },
  {
    slug: "led-lcd-display-repair",
    title: "LED/LCD Display Repair",
    shortDescription:
      "Targeted diagnosis for line defects, double images, dim displays, T-Con faults, and panel signals.",
    detailedDescription:
      "Not every display fault requires a complete screen replacement. Many issues—such as vertical lines, horizontal jitter, solarized colors, or double images—originate in the T-Con board, scaler PCB, or signal pathways. We inspect the display assembly thoroughly before recommending the next step.",
    icon: "ScanLine",
    imageUrl: "/images/panel-bonding.jpg",
    commonProblems: [
      "Double image or vertically jittering picture",
      "Solarized, washed-out, or negative-like colors",
      "Thin vertical or horizontal lines on screen",
      "Half white screen or slow-motion display lag",
      "T-Con board and LVDS/FFC cable contact faults",
    ],
    order: 9,
    isActive: true,
  },
  {
    slug: "panel-bonding",
    title: "Panel Bonding",
    shortDescription:
      "Specialized COF/TAB flex bonding assistance for vertical bars, ribbon detachment, and panel signal faults.",
    detailedDescription:
      "Panel bonding addresses detached or damaged Chip-on-Film (COF) flex ribbon cables connecting the TV glass panel to its source PCB. With careful handling and precision inspection, panel bonding can help resolve specific vertical-line or blank-section display problems when the glass itself is intact.",
    icon: "Wrench",
    imageUrl: "/images/panel-bonding.jpg",
    commonProblems: [
      "Wide vertical white, black, or colored bars",
      "Detached or heat-damaged COF flex ribbon",
      "Moisture or liquid seepage near panel bottom edge",
      "Intermittent vertical strips appearing on screen",
      "Partial blank screen with intact glass panel",
    ],
    order: 10,
    isActive: true,
  },
];

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB.");

  const settingsCol = mongoose.connection.collection("sitesettings");
  await settingsCol.updateOne(
    { key: "main" },
    { $setOnInsert: { ...DEFAULT_SETTINGS, createdAt: new Date(), updatedAt: new Date() } },
    { upsert: true }
  );
  console.log("SiteSettings ensured.");

  const servicesCol = mongoose.connection.collection("services");
  for (const svc of DEFAULT_SERVICES) {
    await servicesCol.updateOne(
      { slug: svc.slug },
      { $setOnInsert: { ...svc, createdAt: new Date(), updatedAt: new Date() } },
      { upsert: true }
    );
  }
  console.log(`Ensured ${DEFAULT_SERVICES.length} services.`);

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const adminCol = mongoose.connection.collection("adminusers");
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const existing = await adminCol.findOne({ email });
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    if (!existing) {
      await adminCol.insertOne({
        email,
        name: ADMIN_NAME,
        passwordHash,
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log(`Created admin account for ${email}.`);
    } else {
      console.log(`Admin account ${email} already exists (skipped overwrite).`);
    }
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set; skipped admin creation.");
  }

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
