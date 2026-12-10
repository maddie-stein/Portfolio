// ============================================================
// YOUR PROJECTS
// To add a project: copy one { ... } block, paste it at the top,
// and change the words. "images" is the gallery (first = cover).
// Image links: either a Framer link like the ones below, or your
// own file, e.g. "images/vase.jpg" (put the file in an images folder).
// ============================================================

const F = "https://framerusercontent.com/images/"; // shortcut for Framer image links

const PROJECTS = [
  {
    slug: "illustrations",
    title: "Illustrations",
    category: "Illustration",
    year: "2026",
    summary: "Ink and watercolor drawings: loose street scenes of city life washed in red, ochre and pale green, and black-and-white pen pieces built from hand-drawn lettering, figures and dense pattern.",
    images: [
      { src: F + "zhsTQrK2WL2fuMN1UKdrosEVbjk.jpg", caption: "Street corner" },
      { src: F + "jbJRNxcSu7CROTBQzp67e7vR40.jpg", caption: "Open Up" }
    ]
  },
  {
    slug: "stacked-vase",
    title: "Stacked Vase",
    category: "Objects",
    year: "2026",
    summary: "A vessel built from stacked rings of plywood, stepped in and out to form a wide shoulder, a narrow neck and a flared lip, then stained a warm red-brown.",
    images: [
      { src: F + "yflFRfb1mya2OzquNcyP5J1UzZY.jpg", caption: "Stacked Vase" }
    ]
  },
  {
    slug: "a-love-letter-to-new-york",
    title: "A Love Letter to New York",
    category: "Editorial Design",
    year: "2026",
    summary: "A mock magazine issue about LCD Soundsystem and New York’s music culture: a cover and four pages of layout, type and image collage around a feature on the band’s return to the city. Student project; not affiliated with Rolling Stone.",
    images: [
      { src: F + "DhY70Rgm1MOOemHF2hwHZuX3w.jpg", caption: "Cover" },
      { src: F + "yvpOhqAa1sjXvkVKMN3QVTXKuA.jpg", caption: "Opening spread" },
      { src: F + "9Np6O9PLbtkOMEUckoKO0QsQDLU.jpg", caption: "Feature, continued" },
      { src: F + "63wY4DcNSGiLTY9XYlOpItjcAR8.jpg", caption: "“The City That Never Stops Dancing”" },
      { src: F + "VfsYWEoH3JIzRpsTY3txIC9lo.jpg", caption: "Back feature opener" }
    ]
  },
  {
    slug: "political-poster",
    title: "Political Poster",
    category: "Graphic Design",
    year: "2026",
    summary: "A vector-illustrated poster about the water AI data centers use: a tap pours into a desktop computer while a figure below waits for the drops that are left. Headline: “Control AI data center water consumption before it controls us.”",
    images: [
      { src: F + "8OAeLMk5mlezQIbVsssGWQXb6Y.jpg", caption: "Poster, draft 2" }
    ]
  },
  {
    slug: "untitled-shirt",
    title: "Untitled Shirt",
    category: "Textiles",
    year: "2026",
    summary: "A white T-shirt, hand-dyed in yellow, orange and pink, printed with black linework and hand-embroidered in red chain stitch.",
    images: [
      { src: F + "GrdLBbioUpfBvsM4wixiWbsEw.jpg", caption: "Detail" }
    ]
  },
  {
    slug: "deep-blue",
    title: "Deep Blue",
    category: "Textiles",
    year: "2026",
    summary: "A wall-hung soft sculpture of a fish: a stuffed denim body with iridescent vinyl fins, edged in stitching and hung with strands of glass beads.",
    images: [
      { src: F + "W7UntrZwIwbEeIAabKB13TpCQOI.jpg", caption: "Deep Blue" }
    ]
  }
];

const ABOUT_PHOTO = F + "9AB3ZWh6FEtyt1NtuwzaNBaUpJo.jpg";
