// "Does this apply to me?" logic. Pure functions, no storage, no network.
// Rules follow the CMS fact sheet for CMS-2454-IFC (June 1, 2026) and the
// Oct 29, 2026 court ruling on medical frailty. It gives likely answers only.

export const INCOME_THRESHOLD_2026 = 580; // federal minimum wage x 80 hours, per CMS
export const HOURS_PER_MONTH = 80;

export const DISABILITY_DURATION = 'has lasted or is expected to last at least 12 months in a row, or is expected to result in death';

export const EXEMPTIONS = [
  { key: 'pregnant', label: 'I am pregnant, or I recently gave birth and have postpartum coverage' },
  { key: 'caregiver', label: 'I am a parent or caretaker of a child 13 or younger, or I care for a person with a disability' },
  { key: 'blind_disabled', label: `I am blind, or I have a medically documented disability that prevents substantial paid work and ${DISABILITY_DURATION} (Social Security’s disability test)` },
  { key: 'adl', label: 'I have a physical, intellectual, or developmental disability that makes it very hard to do at least one basic daily task, like bathing, dressing, eating, using the toilet, or getting in and out of a bed or chair' },
  { key: 'frail', label: 'I have a substance use disorder, a mental health condition that is disabling, or a serious or complex medical condition' },
  { key: 'disability_unsure', label: 'I have a disability or health condition, but I’m not sure it fits the three above' },
  { key: 'veteran', label: 'I am a veteran with a total disability rating' },
  { key: 'aian', label: 'I am American Indian or Alaska Native' },
  { key: 'foster', label: 'I was in foster care and now get Medicaid as a former foster youth' },
  { key: 'treatment', label: 'I am in a drug or alcohol treatment program' },
  { key: 'snaptanf', label: 'I already meet the TANF work rules, or I am in a SNAP household and not excused from SNAP work rules' },
  { key: 'jail', label: 'I am in jail or prison, or was recently released' },
];

// The law's "medically frail" groups (Social Security Act sec. 1902(xx)(9)(A)(ii)):
// blind or disabled under SSA sec. 1614, a disability that significantly impairs one or
// more activities of daily living, a substance use disorder, a disabling mental disorder,
// or a serious or complex medical condition. Not every disability fits, so a person who
// is unsure gets pointed to their state agency instead of a "likely exempt" answer.
export const FRAIL_KEYS = ['blind_disabled', 'adl', 'frail'];

export const ACTIVITIES = [
  { key: 'hours', label: 'I work, volunteer, or join a job program at least ' + HOURS_PER_MONTH + ' hours a month (a mix counts)' },
  { key: 'income', label: 'I earn at least $' + INCOME_THRESHOLD_2026 + ' a month' },
  { key: 'school', label: 'I go to school or job training at least half-time' },
];

const RULE_LINE =
  HOURS_PER_MONTH + ' hours a month of qualifying activities, at least half-time school, or at least $' +
  INCOME_THRESHOLD_2026 + ' in monthly income at the 2026 federal minimum wage';

const GRACE_DATE = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric',
});

function coverageTiming(st) {
  if (st.holdHarmless === 'yes') {
    const through = st.protectedThrough
      ? ' through ' + GRACE_DATE.format(new Date(st.protectedThrough + 'T00:00:00Z'))
      : ' during its grace period';
    return {
      code: 'protected',
      title: 'The rule likely applies, but your state plans to give you more time.',
      summary: "Your state can still check whether you meet the rule. Based on " + st.name +
        "’s reported plan, it won’t deny or end Medicaid solely for not meeting this rule" + through +
        ' if you otherwise qualify.',
    };
  }

  if (st.holdHarmless === 'no') {
    return {
      code: 'at_risk',
      title: 'The rule likely applies, and your coverage may be at risk.',
      summary: st.name + ' says it won’t use the grace period. Check with your state Medicaid agency for when the rule applies to your application or renewal.',
    };
  }

  return {
    code: 'timing_unknown',
    title: 'The rule likely applies. When it can affect your coverage isn’t confirmed here.',
    summary: 'We haven’t confirmed whether ' + st.name +
      ' will use the grace period. Checking whether you meet the rule and denying or ending coverage are separate. Check your state Medicaid notice for the timing that applies to you.',
  };
}

/**
 * @param {object} a answers
 * @param {string} a.state two letter code
 * @param {'under19'|'19to64'|'65plus'|''} a.age
 * @param {'yes'|'no'|'unsure'|''} a.medicare
 * @param {'adult'|'other'|'unsure'|''} a.group
 * @param {string[]} a.exemptions keys from EXEMPTIONS, plus 'unsure'
 * @param {string[]} a.activities keys from ACTIVITIES, plus 'unsure'
 * @param {Array<{code:string,name:string,coverage:string,holdHarmless:string,protectedThrough?:string,implementationDelayedThrough?:string}>} states
 */
export function evaluate(a, states, today) {
  const st = states.find((s) => s.code === a.state);
  if (!st || !a.age || !a.medicare || !a.group) {
    return { code: 'incomplete', title: 'Answer the questions above to see a result.', caveats: [] };
  }
  const caveats = [];
  if (st.coverage === 'waiver') {
    caveats.push(
      st.name + ' has not adopted the full Medicaid expansion. The rule reaches only adults covered through its waiver program, so check your notices closely.',
    );
  }

  if (st.coverage === 'none') {
    return {
      code: 'not_applicable',
      title: 'Likely does not apply: ' + st.name + ' is not required to run this rule.',
      summary: st.name + ' has not adopted the ACA Medicaid expansion and has no covered waiver group. The federal work rule only reaches adults in those groups.',
      caveats,
    };
  }
  if (a.age === 'under19' || a.age === '65plus') {
    return {
      code: 'not_applicable',
      title: 'Likely does not apply: the rule covers adults 19 to 64.',
      summary: 'People under 19 or 65 and older are outside the rule.',
      caveats,
    };
  }
  if (a.medicare === 'yes') {
    return {
      code: 'not_applicable',
      title: 'Likely does not apply: people on Medicare are outside the rule.',
      summary: 'The rule covers adults who are not entitled to or enrolled in Medicare.',
      caveats,
    };
  }
  if (a.group === 'other') {
    return {
      code: 'not_applicable',
      title: 'Likely does not apply: the rule targets the low-income adult group.',
      summary: 'If you get Medicaid for another reason, such as a disability, a pregnancy, or as a parent in a lower income group, the rule is not aimed at you. Your state notice will say which group you are in.',
      caveats,
    };
  }

  if (st.implementationDelayedThrough && today && today <= st.implementationDelayedThrough) {
    return {
      code: 'protected',
      title: st.name + ' has a delayed start for the work rule.',
      summary: 'You do not need to meet or report these work hours through ' +
        GRACE_DATE.format(new Date(st.implementationDelayedThrough + 'T00:00:00Z')) +
        '. Keep responding to other Medicaid notices and renewal requests.',
      caveats,
    };
  }

  const ex = (a.exemptions || []).filter((k) => k !== 'unsure' && k !== 'disability_unsure');
  const disabilityUnsure = (a.exemptions || []).includes('disability_unsure');
  if (ex.length > 0) {
    const hasFrail = ex.some((k) => FRAIL_KEYS.includes(k));
    const frailOnly = ex.every((k) => FRAIL_KEYS.includes(k));
    const steps = [
      'Your state should use available reliable records where possible. If it requests documentation, follow the notice and ask which forms of proof it accepts.',
    ];
    if (hasFrail) {
      steps.push(
        'Your state decides whether your condition fits one of these groups, and it must check again at least once a year. If you are not sure, ask your state Medicaid agency to screen you for a medical frailty exemption.',
        'An Oct 29, 2026 court ruling struck down an additional functional-impairment test. Its scope and appeal status can affect implementation; ask your state agency how it verifies medical frailty.',
      );
    }
    return {
      code: 'exempt',
      title: frailOnly
        ? 'Likely exempt, if your state agrees your condition fits.'
        : 'Likely exempt. You probably do not have to report hours.',
      summary: frailOnly
        ? 'The law excuses people in certain disability and health groups, called "medically frail." You checked at least one of them.'
        : 'You checked at least one group the law excuses from the rule.',
      steps,
      caveats: maybeUnsure(a, caveats),
    };
  }

  const act = (a.activities || []).filter((k) => k !== 'unsure');
  const unsureAny =
    (a.exemptions || []).includes('unsure') ||
    (a.activities || []).includes('unsure') ||
    a.medicare === 'unsure' ||
    a.group === 'unsure';

  if (act.length > 0) {
    return {
      code: 'meets',
      title: 'Likely covered by the rule, and you seem to meet it.',
      summary: 'You will probably have to show it: ' + RULE_LINE + '.',
      steps: [
        'Keep pay stubs, volunteer logs, or school enrollment records.',
        'New applicants must show at least one month before applying (states can ask for up to three). At renewal, states pick how many months to check.',
        'If you get a notice that you are out of compliance, you have 30 days to respond.',
        ...(disabilityUnsure
          ? ['Your disability or health condition may also excuse you. Ask your state Medicaid agency to screen you for a medical frailty exemption.']
          : []),
      ],
      caveats: maybeUnsure(a, caveats),
    };
  }
  if (disabilityUnsure) {
    return {
      code: 'maybe_exempt',
      title: 'Maybe exempt. It depends on your condition.',
      summary: 'The law excuses some people with disabilities or health conditions, but not every condition counts. Your state Medicaid agency decides.',
      steps: [
        `You may qualify if you are blind or have a medically documented disability that prevents substantial paid work and ${DISABILITY_DURATION}. A disability that makes basic daily tasks like bathing, dressing, or eating very hard, a disabling mental health condition, a substance use disorder, or a serious or complex medical condition can also count.`,
        'Call your state Medicaid agency and ask to be screened for a medical frailty exemption. Have a doctor’s note or a disability benefit letter ready if you have one.',
        'Until your state says you are excused, keep records of any work, volunteer, or school hours.',
        'If you get a notice that you are out of compliance, you have 30 days to respond.',
      ],
      caveats: maybeUnsure(a, caveats),
    };
  }
  if (unsureAny) {
    return {
      code: 'unclear',
      title: 'Unclear. Some answers were "not sure".',
      summary: 'Check your latest Medicaid notice, or call your state Medicaid agency, to find out which group you are in and whether you are excused.',
      caveats,
    };
  }
  const end = st.implementationDelayedThrough || st.protectedThrough;
  const timing = end && today > end ? {
    code: 'timing_unknown',
    title: 'The previously reported protection period has ended.',
    summary: 'Check your latest Medicaid notice or contact your state agency to confirm what applies to your application or renewal.',
  } : coverageTiming(st);
  return {
    ...timing,
    steps: [
      'Common ways to meet the rule: ' + RULE_LINE + '.',
      'Ask your state about short-term hardship exceptions. States can excuse people in a hospital or nursing home, in a disaster area, or in a county with high unemployment.',
      'Watch your mail. If you get a notice that you are out of compliance, you have 30 days to respond.',
      ...(timing.code === 'at_risk' ? ['If you lose coverage, you can reapply at any time.'] : []),
    ],
    caveats,
  };
}

function maybeUnsure(a, caveats) {
  if (a.medicare === 'unsure' || a.group === 'unsure') {
    return [...caveats, 'You were not sure about Medicare or your Medicaid group. Your state notice will confirm.'];
  }
  return caveats;
}
