import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://fabnmzxjjtjpjdsseyhv.supabase.co";
const supabaseKey = "sb_publishable_y9p-xtEncWromOS5piFOnw_1-jas86X";

const supabase = createClient(supabaseUrl, supabaseKey);

const mosques = [
  {
    name: "Colonel Bari Jame Mosque",
    latitude: 24.6949746,
    longitude: 90.4119259,
    area: "শিকারীকান্দা",
  },
  {
    name: "Bottola Bazar Jame Mosjid",
    latitude: 24.7766846,
    longitude: 90.3654173,
    area: "খাগডহর",
  },
  {
    name: "Ayub Ali Jame Masjid",
    latitude: 24.7700807,
    longitude: 90.3827273,
    area: "খাগডহর",
  },
  {
    name: "Baishakhai Moulvibari Jame Masjid",
    latitude: 24.7779905,
    longitude: 90.3429561,
    area: "খাগডহর",
  },
  {
    name: "Noor Madina Jame Masjid",
    latitude: 24.7850441,
    longitude: 90.338809,
    area: "খাগডহর",
  },
  {
    name: "Jamiatus Sunnah Extension Building",
    latitude: 24.7077856,
    longitude: 90.4112248,
    area: "শিকারীকান্দা",
  },
  {
    name: "Police Lines Jame Masjid",
    latitude: 24.7710425,
    longitude: 90.3872053,
    area: "খাগডহর",
  },
  {
    name: "Uttara Baitul Akram Jame Masque",
    latitude: 24.77307,
    longitude: 90.3895084,
    area: "খাগডহর",
  },
  {
    name: "Khagdahar Madhyapara Jame Masjid",
    latitude: 24.7787884,
    longitude: 90.3550104,
    area: "খাগডহর",
  },
  {
    name: "Langrar Bazar Jame Mosque",
    latitude: 24.7786621,
    longitude: 90.3247998,
    area: "খাগডহর",
  },
  {
    name: "Al Mansur Jame Masjid",
    latitude: 24.7824482,
    longitude: 90.3434619,
    area: "খাগডহর",
  },
  {
    name: "Begunbari Mor Jame Masjid (Ganeshampur)",
    latitude: 24.7778882,
    longitude: 90.3187724,
    area: "খাগডহর",
  },
  {
    name: "Outer Stadium Jame Mosjid",
    latitude: 24.767326,
    longitude: 90.3870466,
    area: "খাগডহর",
  },
  {
    name: "Baitur Rab Jame Mosque",
    latitude: 24.7749964,
    longitude: 90.38199,
    area: "খাগডহর",
  },
  {
    name: "Salaha Market Jama Mosjid",
    latitude: 24.7768286,
    longitude: 90.3725391,
    area: "খাগডহর",
  },
  {
    name: "Masjid Ayesha (RA)",
    latitude: 24.7786191,
    longitude: 90.369998,
    area: "খাগডহর",
  },
  {
    name: "Al Hera Jame Masjid",
    latitude: 24.7317668,
    longitude: 90.4187239,
    area: "Eastern Bypass",
  },
  {
    name: "Shamvuganj UP Jame Mosque",
    latitude: 24.7652816,
    longitude: 90.4519264,
    area: "Mymensingh",
  },
  {
    name: "Mymensingh Police Line Nodir Par Markaz Mosque",
    latitude: 24.7740219,
    longitude: 90.3870331,
    area: "খাগডহর",
  },
  {
    name: "Tangail Bus Stand Mosque",
    latitude: 24.7673075,
    longitude: 90.3908603,
    area: "খাগডহর",
  },
  {
    name: "Youth Center Mosque",
    latitude: 24.710365,
    longitude: 90.4104599,
    area: "শিকারীকান্দা",
  },
  {
    name: "Baitul Mamur Jame Mosjid",
    latitude: 24.6916639,
    longitude: 90.4108175,
    area: "ময়মনসিংহ",
  },
  {
    name: "Darul Uloom Madrasah Mosque",
    latitude: 24.725232,
    longitude: 90.4119542,
    area: "Eastern Bypass",
  },
  {
    name: "Haqqani Mosque",
    latitude: 24.7376324,
    longitude: 90.4214173,
    area: "Eastern Bypass",
  },
  {
    name: "Baytul Mamur Jame Masjid",
    latitude: 24.7331933,
    longitude: 90.4153191,
    area: "Eastern Bypass",
  },
  {
    name: "Baitul Aman Jame Masjid",
    latitude: 24.7688711,
    longitude: 90.3524582,
    area: "খাগডহর",
  },
  {
    name: "Bus Syndicate Mosque",
    latitude: 24.7587135,
    longitude: 90.4040181,
    area: "Ram Babu Road",
  },
  {
    name: "Kanchijhuli Saheb Quarter Jame Mosjid",
    latitude: 24.7660542,
    longitude: 90.393635,
    area: "Jaynul Abedin Park Road",
  },
  {
    name: "Govt Teachers Training College Mosque",
    latitude: 24.7654037,
    longitude: 90.4004061,
    area: "কাচারী সড়ক",
  },
  {
    name: "Kaderia Namazkhana",
    latitude: 24.7551826,
    longitude: 90.414517,
    area: "Patgudam Road",
  },
  {
    name: "Mymensingh Eidgah Jame Mosque",
    latitude: 24.7649675,
    longitude: 90.3955927,
    area: "খাগডহর",
  },
  {
    name: "Mymensingh Central Jail Mosque",
    latitude: 24.7712891,
    longitude: 90.3820536,
    area: "Mymensingh Jail",
  },
  {
    name: "T&T Office Mosque",
    latitude: 24.7678939,
    longitude: 90.3908127,
    area: "ময়মনসিংহ",
  },
  {
    name: "Waiz Kuruni Jame Musjid",
    latitude: 24.773652,
    longitude: 90.3735989,
    area: "খাগডহর",
  },
  {
    name: "Mymensingh Steel Silo Mosque",
    latitude: 24.7802922,
    longitude: 90.3637826,
    area: "খাগডহর",
  },
  {
    name: "Hotel Silver Castle Mosque",
    latitude: 24.7786167,
    longitude: 90.3677938,
    area: "খাগডহর",
  },
  {
    name: "Jame Mosque",
    latitude: 24.7475129,
    longitude: 90.42225,
    area: "Sherpur Highway",
  },
  {
    name: "Circuit House Mosque",
    latitude: 24.7649084,
    longitude: 90.3996527,
    area: "N3",
  },
  {
    name: "Panjegana Mosque",
    latitude: 24.6606871,
    longitude: 90.4025327,
    area: "ত্রিশাল",
  },
  {
    name: "Golgonda Mosque",
    latitude: 24.7751957,
    longitude: 90.3793615,
    area: "Golongda School Road",
  },
  {
    name: "Maskanda Staff Quarter Mosque",
    latitude: 24.7312473,
    longitude: 90.4082973,
    area: "ঢাকা-ময়মনসিংহ মহাসড়ক",
  },
  {
    name: "Biddut Bhaban Jame Masjid",
    latitude: 24.7637344,
    longitude: 90.401819,
    area: "কাচারী সড়ক",
  },
  {
    name: "Golgonda School Jame Masjid",
    latitude: 24.7723874,
    longitude: 90.3761731,
    area: "Golongda School Road",
  },
  {
    name: "Baitul Jannat Jame Masjid",
    latitude: 24.7479755,
    longitude: 90.4204234,
    area: "Patgudam Road",
  },
  {
    name: "Baytul Aman Mosque",
    latitude: 24.7284284,
    longitude: 90.4340687,
    area: "BAU Residential Area",
  },
  {
    name: "Bainna Bari Masjid",
    latitude: 24.6367504,
    longitude: 90.3991949,
    area: "ত্রিশাল",
  },
  {
    name: "Dilkusha Jame Mosque",
    latitude: 24.7457424,
    longitude: 90.4169247,
    area: "Kristopur Road",
  },
  {
    name: "Kachubari Kristapur Mosque Para Jame Masjid",
    latitude: 24.7451557,
    longitude: 90.4151088,
    area: "Kristopur Road",
  },
  {
    name: "West Dakpara Mosque",
    latitude: 24.9180449,
    longitude: 89.962481,
    area: "জামালপুর",
  },
  {
    name: "Jamalpur Mosque",
    latitude: 24.9212529,
    longitude: 89.9636801,
    area: "জামালপুর",
  },
];

async function seedMosques() {
  console.log("🌙 Starting mosque seeding...");

  let successCount = 0;
  let errorCount = 0;

  for (const mosque of mosques) {
    const { data, error } = await supabase
      .from("mosques")
      .insert({
        name: mosque.name,
        latitude: mosque.latitude,
        longitude: mosque.longitude,
        area: mosque.area,
      })
      .select()
      .single();

    if (error) {
      console.error(`❌ Error adding ${mosque.name}:`, error.message);
      errorCount++;
    } else {
      console.log(`✅ Added: ${mosque.name}`);
      successCount++;
    }
  }

  console.log(`\n📊 Seeding complete!`);
  console.log(`   ✅ Success: ${successCount}`);
  console.log(`   ❌ Errors: ${errorCount}`);
}

seedMosques().catch(console.error);
