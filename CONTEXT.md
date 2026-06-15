# PR Review Practice

An individual learning experience for developers to improve their ability to review pull requests and identify meaningful code problems.

## Language

**Learner**:
The individual using the app to practice pull-request reviewing. The MVP has one local Learner and does not require an account.
_Avoid_: User account, player, reviewer

**Personal Progress**:
A private record of a learner's review performance and development over time. It does not compare the learner with other users.
_Avoid_: Leaderboard, global ranking, community ranking, social score

**Finding**:
A code location and issue category selected by the learner as a potential problem in a practice review.
_Avoid_: Error marker, bug report

**Finding Note**:
An optional explanation the learner adds to a Finding to articulate why the code may be problematic. Notes are encouraged but are not required to submit a review.
_Avoid_: Required explanation

**Confirmed Finding**:
A Finding whose selected code location falls within the accepted range of a known issue and whose category matches that issue.
_Avoid_: Exact-line match

**Incorrect Finding**:
A submitted Finding that does not match a known issue by both accepted code location and category. Incorrect Findings reduce the learner's grade to reward precise reviews.
_Avoid_: Extra finding, false bug

**Review Scope**:
The issue categories selected before a practice review begins. Only known issues in the selected categories contribute to the review's grade, and the scope cannot change during the review.
_Avoid_: Error filter, live category filter

**Challenge**:
A curated, synthetic pull request created for practice, with a known set of issues and explanations. Challenges are authored for the app rather than imported from live repositories.
_Avoid_: Live pull request, imported repository, module

**Challenge Version**:
An immutable edition of a Challenge. Content corrections create a new version so completed Practice Reviews continue to reference the content on which they were graded.
_Avoid_: Mutable challenge, latest content

**Challenge Catalog**:
The collection of available Challenges that the Learner can filter by technology, Challenge Difficulty, and Issue Category.
_Avoid_: Review queue, course

**Recommended Challenge**:
A Challenge suggested from the Learner's weaker Issue Categories while leaving the final selection to the Learner.
_Avoid_: Required next challenge, community recommendation

**Tutorial**:
An optional, prominently recommended guided introduction to the review workflow. It teaches the Learner how to inspect code, create a Finding, use a Hint, submit, and read feedback without acting as a graded Challenge.
_Avoid_: Mandatory onboarding, beginner Challenge

The Tutorial uses a dedicated simplified pull request so its guided answer reveals do not spoil a graded Challenge.

**Tutorial Status**:
The Learner's onboarding state: not started, in progress, completed, or skipped. Exiting preserves the current step for later, while skipping ends the onboarding recommendation without affecting Personal Progress.
_Avoid_: Tutorial grade, Review History entry

Tutorial completion requires the Learner to use both Diff View and File View, reveal a Hint, select the intended changed line, choose the correct Issue Category, decide whether to add a Finding Note, submit the Finding, and open its feedback explanation.

**Issue Guide**:
A searchable reference library of review problems organized by Issue Category and Technology. Its initial collection contains at least 30 examples across Correctness, Security, Performance, Reliability, and Maintainability.
_Avoid_: Challenge Catalog, course

**Guide Example**:
A focused Issue Guide entry containing problematic code, an Example Correction, impact, review reasoning, and an example Finding Note. The correction illustrates one valid approach and may explain assumptions or alternatives rather than claiming to be the only correct answer.
_Avoid_: Known Issue, graded exercise, canonical fix

Guide Examples may also address change-level concerns such as missing tests, unsafe migrations, breaking API changes, insufficient observability, or risky rollout plans. These concerns still use the existing Issue Categories and do not change the changed-line requirement for graded Known Issues.

Each Guide Example includes its scenario and PR intent, problematic change, Guide Self-Check, diagnosis, impact, review reasoning, warning signs, example Finding Note, Example Correction, alternatives, suggested tests, and related examples.

**Guide Self-Check**:
An optional, ungraded prompt that asks the Learner to identify a Guide Example's likely Issue Category or problem before revealing its diagnosis and correction. Responses are not recorded in Personal Progress.
_Avoid_: Quiz grade, Practice Review

**Guide Reading State**:
The Learner's private record of bookmarked and read Guide Examples. It helps organize reference material but is not evidence of review skill and does not affect Personal Progress or recommendations.
_Avoid_: Guide score, mastery

**Technology**:
An extensible tag describing a language, framework, runtime, API technology, database, or similar technical context used by a Challenge. A Challenge may have multiple Technologies.
_Avoid_: Language-only classification, framework field

**Diff View**:
The default Challenge view, showing the changes introduced by the synthetic pull request.
_Avoid_: Code editor

**File View**:
An optional Challenge view showing complete source files when the learner needs context beyond the diff.
_Avoid_: Full diff

**Known Issue**:
An authored problem in a Challenge with an accepted changed-line range, category, explanation, and expected correction. A Known Issue must involve at least one line changed by the synthetic pull request.
_Avoid_: Hidden error, issue in unchanged code

**Issue Category**:
One of the canonical problem types used to scope and classify Known Issues and Findings: Correctness, Security, Performance, Reliability, or Maintainability. Style-only concerns are outside the graded review scope.
_Avoid_: Error type, Style

**Challenge Difficulty**:
An authored indication of how much context and subtle reasoning a Challenge requires: Beginner, Intermediate, or Advanced. It supports Challenge discovery but does not change the grade.
_Avoid_: Score multiplier, dynamic difficulty

**Hint**:
Progressive assistance for one Known Issue. Its three levels reveal the relevant file, then a narrow line range, then the Issue Category; each level used reduces the review grade without revealing the full answer.
_Avoid_: Answer reveal, general tip

**Practice Review**:
A learner's attempt at a Challenge under a fixed Review Scope. Findings remain unvalidated and the number of Known Issues remains hidden until the learner submits the review.
_Avoid_: Live validation, errors-found progress

**Review Grade**:
A score from 0 to 100 based on Confirmed Findings, missed Known Issues, Incorrect Findings, and hints used. It is also presented as a letter grade.
_Avoid_: XP, points, rank score

**Review History**:
The learner's private record of all completed Practice Reviews. Completed reviews are added automatically and may be archived to reduce clutter without deleting their results.
_Avoid_: Saved sessions, manual save

**Review Result**:
The immutable grade and feedback snapshot created when a Practice Review is submitted. It remains tied to the reviewed Challenge Version.
_Avoid_: Live report, recalculated grade

**Active Review**:
The learner's single unfinished Practice Review, which may be resumed later. It must be submitted or abandoned before another Practice Review can begin.
_Avoid_: Draft session, concurrent reviews

**Abandoned Review**:
An unfinished Practice Review the learner explicitly ends without a grade or entry in Review History.
_Avoid_: Failed review, deleted result
