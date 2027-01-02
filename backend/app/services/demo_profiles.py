"""Synthetic GW-2 regression personas. These labels describe the bundled snapshot only."""

# Baseline profile, yes/no follow-ups and a single change that should fail each screen.
STUDENT = dict(state="Maharashtra", categoryGroup="SC", sscPassed=True, currentlyEnrolledPostMatric=True)
BANK = dict(ageYears=32, hasEligibleBankAccount=True)

PROFILES = {
    "mh-post-matric-freeship-sc": (
        dict(STUDENT, parentAnnualIncome=250001, institutionInMaharashtra=True, professionalCourse=False),
        "-hosteller -fatherRecord", {"parentAnnualIncome": 250000}),
    "mh-post-matric-scholarship-sc": (
        dict(STUDENT, parentAnnualIncome=250000, professionalCourse=True),
        "withinCourseLimit -repeatedClassTwice -fatherRecord -hosteller -studyGap -marriedStudent",
        {"parentAnnualIncome": 250001}),
    "mh-shahu-merit": (STUDENT, "juniorCollege sscMerit", {"categoryGroup": "General"}),
    "mh-post-matric-st": (
        dict(STUDENT, categoryGroup="ST", annualHouseholdIncome=240000, professionalCourse=True),
        "-twoYearDrop -renewalST", {"categoryGroup": "SC"}),
    "mh-construction-worker": ({"ageYears": 18}, "constructionTrade constructionDays", {"ageYears": 17}),
    "mh-construction-school": ({}, "bocwRegistered firstTwoChildren classOneTen schoolAttendance",
                               {"schoolAttendance": False}),
    "mh-construction-marriage": ({}, "bocwRegistered workerFirstMarriage", {"workerFirstMarriage": False}),
    "mh-shravan-bal": (dict(state="Maharashtra", ageYears=65, annualHouseholdIncome=20999),
                       "-listedBpl", {"ageYears": 64}),
    "mh-sanjay-gandhi": (dict(state="Maharashtra", annualHouseholdIncome=21000),
                         "niradharGroup -listedBpl -medicalClaim", {"annualHouseholdIncome": 21001}),
    "mh-farm-mechanisation": (dict(categoryGroup="General"),
                              "mahaFarmer singleComponent -recentSubsidy -tractorEquipment", {"recentSubsidy": True}),
    "in-pm-kisan": (dict(farmerCultivableLand=True, incomeTaxPayerInHousehold=False),
                    "-institutionalLand -publicOffice -govEmployee -pension10k -registeredProfession",
                    {"incomeTaxPayerInHousehold": True}),
    "mh-majhi-ladki-bahin": (dict(ageYears=65, state="Maharashtra", annualHouseholdIncome=200000),
                             "womanApplicant ladkiFamily personalLinked -ladkiTax -ladkiEmployee -ladkiBenefit "
                             "-ladkiOffice -ladkiVehicle -useMarriageCard", {"ladkiVehicle": True}),
    "in-pm-ujjwala": (dict(ageYears=18), "womanApplicant -existingLpg deprivation -addressDiffers",
                      {"existingLpg": True}),
    "in-ayushman-70": (dict(ageYears=70), "indianCitizen", {"ageYears": 69}),
    "in-pmsby": (BANK, "pmsbyProvider -pmsbyDuplicate pmsbyDebit", {"ageYears": 71}),
    "in-pmjjby": (BANK, "pmjjbyProvider -pmjjbyDuplicate pmjjbyDebit", {"ageYears": 51}),
    "in-e-shram": (dict(ageYears=59), "unorganised -epfoEsic -personalTaxpayer -govNps -governmentWorker",
                   {"ageYears": 60}),
    "in-pm-sym": (dict(ageYears=40), "unorganised monthlyLimit -personalTaxpayer -epfoEsic -npsMember -governmentPension",
                  {"npsMember": True}),
    "in-atal-pension": (dict(BANK, ageYears=40), "indianCitizen birthday40 savingsAccount -everTaxpayer -existingApy",
                        {"birthday40": False}),
    "in-pm-surya-ghar": ({}, "indianCitizen suitableRoof powerConnection -otherSolarSupport", {"otherSolarSupport": True}),
    "in-vishwakarma": (dict(ageYears=18), "traditionalCraft -otherArtisan -govFamily -creditOverlap",
                       {"govFamily": True}),
    "in-sukanya": ({}, "girlGuardian girlUnderTen -existingSukanya -twoAccounts", {"girlUnderTen": False}),
}


def passing_profile(slug):
    basics, answers, _ = PROFILES[slug]
    return dict(consent_flag=True, **basics, answers={
        key.lstrip("-"): not key.startswith("-") for key in answers.split()
    })


# Frozen expected checklists for the matching profiles, in presentation order.
# Keep separate from the live catalogue so omitted or extra items are detectable.
CHECKLISTS = {
    "mh-post-matric-freeship-sc": "income-cert caste caste-valid marks-last marks-ssc-hsc",
    "mh-post-matric-scholarship-sc": "income-cert caste marks-last marks-ssc-hsc",
    "mh-shahu-merit": "caste ssc-score school-leaving class11",
    "mh-post-matric-st": "caste income-cert marks-last caste-valid",
    "mh-construction-worker": "bocw-form age work-days address identity photos-3",
    "mh-construction-school": "bocw-school-form attendance",
    "mh-construction-marriage": "bocw-marriage-form marriage first-marriage",
    "mh-shravan-bal": "shravan-form residence age pension-income",
    "mh-sanjay-gandhi": "niradhar-form residence age pension-income",
    "mh-farm-mechanisation": "farmer-id aadhaar land712 land8a quote machinery-test farm-declaration farm-sanction",
    "in-pm-kisan": "aadhaar farm-title dbt-bank pm-kyc pm-registration",
    "in-pm-ujjwala": "pmuy-form aadhaar family-list adult-ids pmuy-bank deprivation",
    "mh-majhi-ladki-bahin": "aadhaar ladki-residence ladki-income dbt-bank ladki-promise photo",
    "in-ayushman-70": "aadhaar",
    "in-pmsby": "pmsby-form bank suraksha-kyc nominee",
    "in-pmjjby": "pmjjby-form bank suraksha-kyc nominee",
    "in-e-shram": "aadhaar eshram-mobile bank",
    "in-pm-sym": "aadhaar sym-account phone sym-form",
    "in-atal-pension": "apy-form bank apy-nominee apy-aadhaar",
    "in-pm-surya-ghar": "power phone solar-form solar-details commission solar-bank",
    "in-vishwakarma": "aadhaar phone bank artisan-family",
    "in-sukanya": "ssy-form girl-birth guardian",
}
