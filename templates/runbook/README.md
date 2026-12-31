# Verb and object

Replace the heading with the action. Name the symptom or exact alert, the decision this procedure supports, its owner and the environments it covers.

## Before you start

- What must be true? Give a tiny example and the starting state.
- Which tools, permissions and private mappings does it need? How can the operator tell the target is correct?
- What can change, who might be affected and what would make recovery unsafe?

## By hand

1. Inspect the starting state. Name the baseline and what to do if it fails.
2. Preview the action. Show the expected selection and one example of a wrong selection.
3. Perform the action. Compare the affected behavior and a control with the baseline.
4. Describe each failure that changes the next step. Include the first useful diagnostic and who owns it.

## Optional command

Give the working directory, exact invocation, inputs, side effects, expected output and exit status. Include a way to exercise a failure safely. Delete this section for a manual procedure.

## Recovery and evidence

How do you undo the change, verify recovery and handle newer data? What temporary material can be removed later? For an observation alone, state how to recheck it.

Record the target, revisions, time, observation, recovery and next action in the existing task. When useful, add the last successful synthetic exercise here with its scope and revision.
