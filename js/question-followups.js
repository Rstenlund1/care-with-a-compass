/* Public formative follow-ups. Preserve question IDs and option indices for saved learners. */
window.COMPASS_QUESTION_FOLLOWUPS={
  "C1Q01": {
    "correctLead": "The floater has the group, and you have checked on the child and spoken privately with the caregiver. The caregiver says they may quit unless you restore their assignment.",
    "repairLead": "A second caregiver raises a concern about the employee's tone. The employee wants to know whether they will keep their assignment.",
    "prompt": "What do you do before confirming who will take the group?",
    "options": [
      {
        "text": "Arrange qualified coverage. Check on the child, then speak privately with the employee.",
        "level": 2,
        "why": "Private follow-up gives the employee a chance to explain while a named adult protects the child."
      },
      {
        "text": "Schedule a private conversation at the end of the shift and ask the lead teacher to monitor the employee without changing the assignment.",
        "level": 1,
        "why": "The lead teacher can observe, but the caregiver stays in charge of the group until the shift ends."
      },
      {
        "text": "Tell staff that questioning your judgment will result in immediate dismissal.",
        "level": 0,
        "why": "Threatening dismissal shuts down reporting and gives the director no evidence about the child's care."
      }
    ],
    "paths": {
      "preferred": {
        "prompt": "What do you tell the caregiver about returning to the group?",
        "options": {
          "0": {
            "text": "Keep the floater in charge. Agree privately on what must change before reassignment.",
            "why": "The floater keeps the group supervised. Clear expectations give the caregiver a fair way to demonstrate readiness."
          },
          "1": {
            "text": "Leave the floater in charge and promise to revisit the assignment at the end of the shift.",
            "why": "The children remain covered. The caregiver still needs to know what you will look for before restoring the assignment."
          }
        }
      }
    }
  },
  "C1Q02": {
    "correctLead": "The times have been corrected, but a parent asks why yesterday's record was changed.",
    "repairLead": "A parent asks how staff established yesterday’s arrival time and whether they can see their child’s entry.",
    "prompt": "What record would you show the parent, and what would you keep on file?",
    "options": [
      {
        "text": "Verify the time, retain the original and show the parent their child’s entry with any dated correction.",
        "level": 2,
        "why": "A correction belongs beside the original. The parent can see the evidence for their own child’s time without seeing other children’s records."
      },
      {
        "text": "Flag the disputed times, keep the original entries and tell the parent when the review will finish.",
        "level": 1,
        "why": "Flagging the dispute preserves the evidence. Someone still needs to verify the actual times and enter a traceable correction."
      },
      {
        "text": "Replace the original record so nobody can see a change was made.",
        "level": 0,
        "why": "Replacing the source removes the evidence needed to explain the discrepancy to the parent."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Show the parent their child’s original entry and the dated correction. Explain how the time was verified.",
            "why": "The parent can trace the change without seeing other children’s attendance. Both entries stay on file."
          },
          "1": {
            "text": "Give the parent the corrected time and offer a private meeting if they still have questions.",
            "why": "The time answers part of the question. It leaves the parent unable to see why the entry changed."
          }
        }
      }
    }
  },
  "C1Q03": {
    "correctLead": "The caregivers reconciled the missing entries before the next dose. At shift change, neither can say who should read back a new instruction.",
    "repairLead": "The staff conflict persists, and the next shift discovers an unclear medication update.",
    "prompt": "What should happen before another handoff?",
    "options": [
      {
        "text": "Check today's medication update against the plan. Name who reads it back at handoff.",
        "level": 2,
        "why": "The team checks the instruction that could be missed and agrees who will verify receipt on the next shift."
      },
      {
        "text": "Ask the shift lead to read back today's medication update at handoff. Leave the two teams to work out who checks later changes.",
        "level": 1,
        "why": "Today's read-back closes one gap. The next change can still go unverified if ownership remains unclear."
      },
      {
        "text": "Treat the disagreement as a personality issue and stop reviewing handoff records.",
        "level": 0,
        "why": "An uncovered medication update is a care issue even if the educators also need help working together."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Name who gives and who reads back the new instruction. Listen to the handoff.",
            "why": "The earlier entries have been reconciled. An observed read-back checks whether both people can carry a new instruction across shifts."
          },
          "1": {
            "text": "Have the lead teacher read back today’s change. Let the next shift decide who will do it tomorrow.",
            "why": "The change reaches this shift. The next pair of caregivers still lacks an assigned handoff."
          }
        }
      }
    }
  },
  "C1Q04": {
    "correctLead": "You named a relief adult for one-to-one care. At pickup the caregiver says nobody actually took over for their break.",
    "repairLead": "The complaint turns into open conflict, and a caregiver says they cannot safely continue.",
    "prompt": "Who can take over now, and what should you review before the next shift?",
    "options": [
      {
        "text": "Have a qualified adult take over. Review assignments and missed breaks before the next shift.",
        "level": 2,
        "why": "The handoff addresses the current strain. Comparing actual assignments shows whether the same caregiver repeatedly carries the heaviest load."
      },
      {
        "text": "Meet with both employees about respectful communication, but leave workloads unchanged until next month's staffing review.",
        "level": 1,
        "why": "A private discussion may reduce tension. The exhausted caregiver still needs a workable relief arrangement today."
      },
      {
        "text": "Punish the complaining employee before examining assignments.",
        "level": 0,
        "why": "Punishing the complaint before looking at assignments could leave a genuine coverage problem in place."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Arrange an actual handoff now and find out why the named relief adult never took over.",
            "why": "Find out whether the relief teacher actually arrived and took over. Another assignment may have kept them from getting there in time."
          }
        }
      }
    }
  },
  "C1Q05": {
    "correctLead": "You approve an adjusted schedule, but the floater is called to a second classroom at the same time.",
    "repairLead": "The floater is already covering another room when the employee asks to leave for class. Nobody has accepted this room’s assignment.",
    "prompt": "What protects supervision when two rooms need the same floater?",
    "options": [
      {
        "text": "Keep both rooms covered. Name a qualified alternate for Tuesday's overlap.",
        "level": 2,
        "why": "The director can support the educator's studies once actual qualified coverage is arranged in both rooms."
      },
      {
        "text": "Keep the educator in their room today and promise to look at next Tuesday’s roster later.",
        "level": 1,
        "why": "Today’s group stays covered. The same overlap can recur without a named relief assignment for next Tuesday."
      },
      {
        "text": "Count the floater in two classrooms simultaneously.",
        "level": 0,
        "why": "One employee cannot supervise both classrooms at the same time."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Keep the floater on one assignment. Find qualified cover for the other before anyone leaves.",
            "why": "The trial roster no longer matches the two rooms. Each group needs someone physically available to take its assignment."
          }
        }
      }
    }
  },
  "C1Q06": {
    "correctLead": "Safe coverage is arranged, but the employee asks to return to child supervision immediately.",
    "repairLead": "The employee asks who will decide when they can resume direct care. A colleague raises a concern about readiness.",
    "prompt": "How will you decide whether the employee can safely return to the assignment?",
    "options": [
      {
        "text": "Arrange qualified coverage. Speak privately with the employee before restoring the assignment.",
        "level": 2,
        "why": "The employee can discuss readiness privately while the children remain with qualified coverage."
      },
      {
        "text": "Arrange relief for this shift and offer a private check-in, leaving the decision about the next assignment for tomorrow's opener.",
        "level": 1,
        "why": "Relief today protects children. The opener still needs clear responsibility for checking readiness before reassignment."
      },
      {
        "text": "Require the employee to disclose private medical information to the full staff.",
        "level": 0,
        "why": "Sharing personal medical information with coworkers does not determine who can safely provide care."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Keep relief assigned. Privately agree on safe duties and when to reassess.",
            "why": "The children already have cover. The employee gets a specific assignment and knows when readiness for solo duty will be reviewed."
          },
          "1": {
            "text": "Keep today’s cover and leave tomorrow’s decision for whoever opens the program.",
            "why": "Today’s children stay supervised. Nobody has been assigned to assess readiness for the next shift."
          }
        }
      }
    }
  },
  "C2Q01": {
    "correctLead": "You saved the footage and made the required reports. At pickup a parent asks, “Did the employee do it?”",
    "repairLead": "Before pickup, you confirm that the original footage is saved, the reports have reached the agencies and qualified cover is in place. A parent asks who is supervising their child while the allegation is being assessed.",
    "prompt": "What can you tell the parent today?",
    "options": [
      {
        "text": "Tell the parent who supervises their child now. Keep the unresolved allegation private.",
        "level": 2,
        "why": "The family can hear what protects children now without hearing an allegation presented as a finding."
      },
      {
        "text": "Give the parent a time for an update and decline to discuss today’s supervision.",
        "level": 1,
        "why": "An update time helps the family plan. They can also be told who has taken responsibility for their child now."
      },
      {
        "text": "Announce an unproven finding to every family.",
        "level": 0,
        "why": "Declaring guilt publicly risks identifying people and prejudging facts still being investigated."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Explain who is supervising their child and when the family can expect an update.",
            "why": "The parent gets verified information about their child while investigators assess the allegation."
          }
        }
      }
    }
  },
  "C2Q02": {
    "correctLead": "After you respond to the concerns about the child’s safety, another family accuses you of targeting unhoused parents.",
    "repairLead": "A parent asks how staff distinguished the danger they saw from assumptions about the family’s housing. You learn that the child welfare call about today’s danger is still pending.",
    "prompt": "What should guide your response to the allegation of bias?",
    "options": [
      {
        "text": "Document observations, offer family support and report any concern that meets the threshold.",
        "level": 2,
        "why": "Specific observations give the director a basis for action and allow the family to challenge assumptions about housing."
      },
      {
        "text": "Offer a private family meeting about supports and record the concern about bias. Leave the review of the underlying observations for another conversation.",
        "level": 1,
        "why": "A private meeting supports the family. The director still owes them a review of how the actual safety observations were evaluated."
      },
      {
        "text": "Treat homelessness alone as proof of neglect.",
        "level": 0,
        "why": "Housing instability alone cannot establish what the child experienced."
      }
    ],
    "paths": {
      "preferred": {
        "prompt": "What can you tell the other family?",
        "options": {
          "0": {
            "text": "Explain the safety criteria without identifying any child or family.",
            "why": "The complaint came from another family. A general explanation addresses bias without identifying the child or describing a confidential report."
          },
          "1": {
            "text": "Offer the other family a meeting about available housing resources.",
            "why": "Resources may help families, but this parent asked how the program makes fair safety decisions."
          }
        }
      },
      "repair": {
        "options": {
          "0": {
            "text": "Call county child welfare about today’s danger. Discuss the observed concerns privately with the affected parent.",
            "why": "The firsthand observations and reported threat require prompt action. Explain the basis for the decision without treating temporary housing as evidence of neglect."
          }
        },
        "prompt": "What needs attention now?"
      }
    }
  },
  "C2Q03": {
    "correctLead": "You cooperate with the licensing visit, but the complainant posts accusations online.",
    "repairLead": "The complainant posts allegations online while the licensing visit is still underway.",
    "prompt": "How should you respond to the public allegations?",
    "options": [
      {
        "text": "Preserve the records. Update the family privately with verified facts.",
        "level": 2,
        "why": "Preserving the original material supports review. A private factual response gives the family a contact without exposing confidential information."
      },
      {
        "text": "Send a reassuring message about program safety to the entire parent group and leave the particular allegation for licensing to investigate.",
        "level": 1,
        "why": "General reassurance does not address the family's specific concern or protect the records needed to examine it."
      },
      {
        "text": "Publish the complainant's private records to discredit them.",
        "level": 0,
        "why": "Publishing a family's private records exposes them and obstructs a fair response to the complaint."
      }
    ]
  },
  "C2Q04": {
    "correctLead": "You made the report. Staff are debating possible dismissal in the break room, and the child’s family asks what protection is in place.",
    "repairLead": "Staff are debating the allegation in the break room. A family asks what temporary protections are in place.",
    "prompt": "What do you do about staff speculation?",
    "options": [
      {
        "text": "Keep qualified coverage. Stop staff-room speculation and give investigators the original accounts.",
        "level": 2,
        "why": "Temporary protection can continue while the investigator assesses the allegation and the director limits workplace speculation."
      },
      {
        "text": "Keep the temporary reassignment in place and discourage staff gossip, but postpone a factual family update until investigators finish.",
        "level": 1,
        "why": "Reassignment and discouraging gossip protect people. A family can still receive an appropriate update on the verified safety process."
      },
      {
        "text": "Tell the staff the allegation is false because the employee denied it.",
        "level": 0,
        "why": "An employee's denial is an account to document, not a finding about what happened."
      }
    ],
    "paths": {
      "repair": {
        "prompt": "What needs attention while staff are debating the allegation?",
        "options": {
          "0": {
            "text": "Keep the child with a safe adult, report the witness’s account, and update the family privately about supervision.",
            "why": "The child’s protection and the individual reporting duty cannot wait for agreement in the break room. The family can hear what protects their child now."
          },
          "1": {
            "text": "Stop the gossip and assign safe coverage. Wait for a staff meeting before addressing the report.",
            "why": "Coverage and privacy help, but a staff meeting cannot be a prerequisite for promptly reporting the witness’s account."
          }
        }
      }
    }
  },
  "C2Q05": {
    "correctLead": "The qualified caregiver remains assigned. In your private conversation the parent describes no incident, but says the family may leave unless the caregiver is moved.",
    "repairLead": "The parent's objection escalates and a staff member reports discriminatory treatment.",
    "prompt": "What do you say to the parent, and what do you do about the assignment?",
    "options": [
      {
        "text": "Keep the caregiver assigned. Discuss the parent's specific concern privately.",
        "level": 2,
        "why": "The director hears the family and checks that any arrangement preserves children's supervision and fair treatment of a qualified employee."
      },
      {
        "text": "Keep the caregiver assigned and end the discussion without inviting any specific safety concern.",
        "level": 1,
        "why": "The caregiver keeps the assignment. Closing the conversation discourages the family from bringing forward an actual observation."
      },
      {
        "text": "Publicly shame the parent and disclose confidential staffing details.",
        "level": 0,
        "why": "Public shaming and disclosure of staffing details create a new privacy problem."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Keep the assignment. Explain how the program handles any new concern about conduct.",
            "why": "The parent has already had a private opportunity to describe an incident. They know how a concrete concern will be heard while the caregiver receives fair treatment."
          },
          "1": {
            "text": "Keep the assignment and give the parent the withdrawal form without addressing their concern.",
            "why": "The caregiver keeps the assignment. The parent leaves without hearing how an actual concern would be reviewed."
          }
        }
      },
      "repair": {
        "options": {
          "0": {
            "text": "Keep the caregiver assigned. Document the reported treatment and hear any specific concern privately.",
            "why": "The director can address the reported bias while giving the family room to describe an actual observation."
          }
        }
      }
    }
  },
  "C2Q06": {
    "correctLead": "You protect confidentiality, but a parent claims that the lack of details means the program is hiding something.",
    "repairLead": "Other families press for names while the investigation remains open.",
    "prompt": "What information can you share with families while you protect the employee’s privacy?",
    "options": [
      {
        "text": "Explain the verified safeguards and timing of updates. Protect the employee's privacy.",
        "level": 2,
        "why": "Families learn how children are protected and who will update them without obtaining confidential information about the employee."
      },
      {
        "text": "Ask families to trust that the program has followed its policy and decline to discuss even verified safety steps.",
        "level": 1,
        "why": "Protecting personal details matters. General reassurance withholds process information the director could share."
      },
      {
        "text": "Name the accused employee and declare guilt before findings.",
        "level": 0,
        "why": "Naming an employee and declaring guilt treats an unresolved allegation as established."
      }
    ]
  },
  "C2Q07": {
    "correctLead": "You stop repeated questioning and report appropriately, but a colleague has already written speculative notes.",
    "repairLead": "The teacher brings the child’s account and another staff member’s speculative notes. The child welfare call is still pending.",
    "prompt": "What should happen to the records?",
    "options": [
      {
        "text": "Keep original notes. Date corrections and identify what each writer actually witnessed.",
        "level": 2,
        "why": "Original notes stay available, while dated corrections show which details were observed and which were interpretations."
      },
      {
        "text": "Keep the originals and add a dated note identifying which details were personally observed. Leave the speculative statements unaddressed.",
        "level": 1,
        "why": "This preserves the record and identifies firsthand facts, but an investigator may still mistake the unmarked speculation for an observation."
      },
      {
        "text": "Have staff rehearse a single story before meeting investigators.",
        "level": 0,
        "why": "Rehearsing a shared account contaminates the independent recollections the investigation needs."
      }
    ],
    "paths": {
      "repair": {
        "prompt": "How do you handle the pending call and the two accounts?",
        "options": {
          "0": {
            "text": "Call child welfare now. Preserve both originals and identify which details came from the child.",
            "why": "The disclosure can be reported immediately. Keeping the accounts separate lets the investigator distinguish what the child said from staff interpretation."
          },
          "1": {
            "text": "Mark the speculation on a dated addendum and leave the phone report for the end of the shift.",
            "why": "The addendum protects the record. Waiting until the end of the shift unnecessarily delays the mandated report."
          }
        }
      }
    }
  },
  "C3Q01": {
    "correctLead": "You cover the opening safely, but the same teacher is late again and no backup is available.",
    "repairLead": "Opening coverage remains tight, and another staff member asks to leave for a scheduled appointment.",
    "prompt": "How do you prevent a repeat coverage gap?",
    "options": [
      {
        "text": "Keep a qualified opener on site. Record arrival times and name tomorrow's backup.",
        "level": 2,
        "why": "Checking who is actually present protects the children at opening and produces an accurate record for addressing repeat lateness."
      },
      {
        "text": "Stay with the group and verify coverage for today's appointment. Ask the opening team to discuss the recurring gap at its next meeting.",
        "level": 1,
        "why": "The director covers today's gap. The next opening still needs a named fallback and a way to verify attendance."
      },
      {
        "text": "Change the timesheet to show the scheduled rather than actual start time.",
        "level": 0,
        "why": "An altered timesheet cannot supply a qualified person to the room."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Stay with today’s children. Hold tomorrow’s admissions until qualified cover arrives.",
            "why": "The director can protect today’s group even when no backup is available. Tomorrow’s admission decision needs an explicit staffing condition."
          },
          "1": {
            "text": "Stay with today’s group and leave tomorrow’s opening to the posted schedule.",
            "why": "Your presence covers today’s group. The posted roster cannot protect tomorrow’s opening if the same person is late again."
          }
        }
      }
    }
  },
  "C3Q02": {
    "correctLead": "You prevent excess attendance, but a parent insists that a few minutes over ratio does not matter.",
    "repairLead": "At the next opening, one qualified teacher has 12 children. A family is still at the door with a thirteenth child. No qualified relief has arrived.",
    "prompt": "Who can come into the classroom while you wait for relief?",
    "options": [
      {
        "text": "Keep arrivals with parents until qualified relief arrives or attendance drops.",
        "level": 2,
        "why": "A named handoff or delayed admission keeps actual supervision within the stated classroom limit."
      },
      {
        "text": "Keep the arriving child with their parent and call qualified relief. Leave the next arriving families to check in as usual.",
        "level": 1,
        "why": "Today's arriving child is safe with their parent. Without an intake plan, the next family could enter before relief arrives."
      },
      {
        "text": "Allow the excess ratio because it will probably last only a few minutes.",
        "level": 0,
        "why": "The children would be over the stated limit throughout those minutes."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Explain why the child must wait with their parent. Give the family a time for a staffing update.",
            "why": "The thirteenth child has not been admitted. The parent gets a concrete update while the teacher keeps the existing group."
          }
        }
      }
    }
  },
  "C3Q03": {
    "correctLead": "You verify licensing limits, but the enrollment team has already promised families new spaces.",
    "repairLead": "The enrollment team advertised openings before verifying age-group staffing and capacity.",
    "prompt": "The families believe they have places. What do you tell them?",
    "options": [
      {
        "text": "Check classroom limits and qualified staffing. Call families whose promised spaces cannot open.",
        "level": 2,
        "why": "A capacity check tied to children's ages and available staff gives the director reliable information to correct earlier offers."
      },
      {
        "text": "Pause new offers and check the classroom's approved capacity. Wait for families with existing offers to call before discussing changes.",
        "level": 1,
        "why": "Pausing offers prevents new promises. Families already planning around a place still need a timely correction."
      },
      {
        "text": "Use the site's overall licensed number to justify the promised places and combine the available teachers temporarily, regardless of children's ages.",
        "level": 0,
        "why": "An overall site number does not establish that this classroom can safely and lawfully accept that age mix."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Call the families with the verified openings. Offer a waiting-list place where the promised space is unavailable.",
            "why": "The room and staff have already been checked. Families now need accurate information about whether their child has a place."
          }
        }
      }
    }
  },
  "C3Q04": {
    "correctLead": "You arrange a safe response to the water outage, but a family arrives expecting normal care.",
    "repairLead": "The water remains unavailable and staff disagree whether operations can continue.",
    "prompt": "What do you need to confirm before care can continue?",
    "options": [
      {
        "text": "Pause intake. Verify safe operations with licensing and arrange supervised pickup if needed.",
        "level": 2,
        "why": "This addresses supervision, sanitation and family reunification while the director verifies which operations can safely continue."
      },
      {
        "text": "Pause admissions, supervise children already present, and notify families about the outage while awaiting a repair estimate.",
        "level": 1,
        "why": "Pausing intake and alerting families help, but a repair estimate cannot establish whether care can safely continue while facilities are unusable."
      },
      {
        "text": "Tell families the water outage has been resolved operationally because staff purchased bottled water, even though the toilets and handwashing sinks remain unusable.",
        "level": 0,
        "why": "Bottled drinking water does not restore toilets or handwashing sinks."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Keep arrivals out of the affected rooms. Tell the family where the supervised handoff will happen.",
            "why": "The immediate response is underway. The arriving family needs the current closure or pickup arrangement before leaving a child."
          }
        }
      }
    }
  },
  "C3Q05": {
    "correctLead": "The emergency plan is revised, but the next drill reveals that a substitute never learned it.",
    "repairLead": "A child with mobility needs cannot use the assumed evacuation route during practice.",
    "prompt": "What demonstrates that the plan actually works?",
    "options": [
      {
        "text": "Have the substitute rehearse evacuation using each child's supports. Record obstacles.",
        "level": 2,
        "why": "A drill with the actual substitute and supports shows whether each child can use the plan."
      },
      {
        "text": "File the revised evacuation plan, email it to substitutes, and assume staff will follow it without a supervised drill.",
        "level": 1,
        "why": "Distribution creates a record of notice. It gives no evidence that substitutes can carry out the evacuation."
      },
      {
        "text": "Excuse children who need extra mobility or sensory support from the evacuation drill and count their absence as an acceptable accommodation rather than testing their plan.",
        "level": 0,
        "why": "Excluding children from the drill hides the very barriers the plan needs to address."
      }
    ],
    "paths": {
      "repair": {
        "options": {
          "0": {
            "text": "Find a usable route with the child and assigned adult. Rehearse it during the next drill.",
            "why": "A route the child cannot use is the observed problem. Practicing the accessible route with the responsible adult tests whether the correction works."
          }
        }
      }
    }
  },
  "C3Q06": {
    "correctLead": "You remove unsafe food, but a staff member says the disposal rules are confusing.",
    "repairLead": "Before snack, an aide points to two packages. One has a quality date that has passed. The other was left out of the refrigerator. The aide asks whether the same rule applies.",
    "prompt": "How do you correct the food-safety process?",
    "options": [
      {
        "text": "Set aside suspect food. Watch the aide check formula dates and storage temperatures.",
        "level": 2,
        "why": "The director removes current hazards and watches whether staff can distinguish the different storage and labeling risks next time."
      },
      {
        "text": "Email the food-storage rules to staff and ask them to initial a checklist, without checking later food-handling practices.",
        "level": 1,
        "why": "A signed acknowledgment records receipt of instructions. It does not show how the aide handles food in practice."
      },
      {
        "text": "Treat the infant formula's use-by marking as a general freshness suggestion, and apply the same discretionary food-date rule to every item in the storeroom.",
        "level": 0,
        "why": "An infant formula use-by date and the storage temperature of perishable food require different decisions from an ordinary quality date."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Ask the aide to demonstrate the three decisions using a quality date, a formula use-by date, and a temperature log.",
            "why": "Unsafe food was already removed. The demonstration shows whether the aide can distinguish quality dates, formula limits and unsafe storage."
          }
        }
      },
      "repair": {
        "options": {
          "0": {
            "text": "Set aside the temperature-abused food. Have the aide check the shelf-stable package’s condition and storage history.",
            "why": "A passed quality date and unsafe refrigeration are different facts. The two items call for separate decisions under the program’s food-safety procedure."
          }
        }
      }
    }
  },
  "C3Q07": {
    "correctLead": "You correct the pickup record, but yesterday's log has several nicknames without times.",
    "repairLead": "The director finds another sign-out with a nickname and no verified departure time.",
    "prompt": "How would you fix yesterday's entries and today's pickup routine?",
    "options": [
      {
        "text": "Keep originals, add verified corrections and reteach the sign-out at pickup.",
        "level": 2,
        "why": "Verified corrections preserve the integrity of earlier records, and clearer handoff instructions address why the errors recur."
      },
      {
        "text": "Keep the original entries and ask families to verify the missing details. Plan to discuss the recurring handoff problem at next month's meeting.",
        "level": 1,
        "why": "Seeking accurate details protects the record. Waiting a month leaves staff without a corrected procedure at the next pickup."
      },
      {
        "text": "Rewrite yesterday's pickup records using each family's usual arrival time and replace the original entries so the paperwork appears complete during inspection.",
        "level": 0,
        "why": "Usual pickup times are estimates. Entering them as departure times would make them look verified."
      }
    ]
  },
  "C3Q08": {
    "correctLead": "The first child is now signed in. The second family is waiting for a verified departure. The coordinator wants to mark an absent enrolled child as discharged to offer another space.",
    "repairLead": "The center is full. Two families at the door still have their children with them. The coordinator says another teacher could take them both.",
    "prompt": "What can you authorize now?",
    "options": [
      {
        "text": "Keep both arrivals with their families. Explain the limit and arrange alternatives.",
        "level": 2,
        "why": "The arriving children stay with responsible adults until a safe placement is available, and the team addresses the enrollment conflict."
      },
      {
        "text": "Keep both arriving children with their families and explain that the center is full today. Defer reviewing why both families expected places.",
        "level": 1,
        "why": "The immediate capacity limit is protected, but families still need follow-up on the conflicting offers."
      },
      {
        "text": "Adjust the attendance records so two additional children fit on paper, then promise the families that the discrepancy will be corrected before the next licensing visit.",
        "level": 0,
        "why": "Changing attendance entries changes the paperwork, not the number of children in care."
      }
    ],
    "selectionRoutes": {
      "repair": {
        "C": "repair-over-capacity",
        "D": "repair-over-capacity"
      }
    },
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Keep the second child with their family until verified sign-out. Leave the absent child enrolled.",
            "why": "The first child is already in care. Check that the child has actually left before using that place for another child."
          },
          "1": {
            "text": "Keep the second family waiting and say you will call tomorrow, without checking today’s departures.",
            "why": "The capacity limit is protected. The family was offered the next verified opening and still needs an accurate update."
          },
          "2": {
            "text": "Mark the absent child as discharged and admit the waiting child.",
            "why": "Changing an enrollment entry creates no additional licensed capacity."
          }
        }
      },
      "repair-over-capacity": {
        "lead": "Both arriving children are now in care. A physical headcount puts the center one child over its licensed capacity. Both rooms have enough teachers.",
        "options": {
          "0": {
            "text": "Pause admissions. Supervise both children while arranging an authorized pickup.",
            "why": "Both children have already entered. Maintain supervision until the handoff brings attendance within the licensed limit. Preserve the original times and check whether you need to notify anyone."
          },
          "1": {
            "text": "Stop new admissions and keep both children supervised until the normal pickup time.",
            "why": "A pause prevents a further admission but allows the known overage to continue without arranging an earlier safe handoff."
          },
          "2": {
            "text": "Remove one child from the attendance sheet while both stay in the classroom.",
            "why": "The children are still in care. Deleting an entry hides the overage and compromises the headcount."
          }
        }
      }
    }
  },
  "C3Q09": {
    "correctLead": "The licensing analyst’s identity and assignment are confirmed. The analyst requests current records, and staff cannot find one folder.",
    "repairLead": "The visitor presents credentials. A teacher tells you that some records may be in another room.",
    "prompt": "How should the center handle access and records?",
    "options": [
      {
        "text": "Verify credentials. Help locate the records while qualified teachers supervise the children.",
        "level": 2,
        "why": "The analyst can inspect required records while qualified staff continue supervising the children."
      },
      {
        "text": "Verify the credentials and arrange access while qualified staff supervise the children. Leave the missing records for a later search.",
        "level": 1,
        "why": "Verified access is a good start. Assign someone to find the missing records and tell the analyst when to expect them."
      },
      {
        "text": "Alter records before the inspection to remove discrepancies.",
        "level": 0,
        "why": "Altering records before inspection conceals the condition the analyst is there to examine."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Give the analyst the available records and assign someone off classroom duty to locate the folder.",
            "why": "The analyst has been verified. A named search keeps the inspection moving while teachers stay with their children."
          },
          "1": {
            "text": "Bring the records you have and leave the missing folder for the next shift to find.",
            "why": "The analyst can begin inspection. Nobody is looking for the requested folder during the visit."
          }
        }
      }
    }
  },
  "C4Q01": {
    "correctLead": "EMS transports the child and you coordinate the handoff, but the parent says they have no way to reach the hospital.",
    "repairLead": "The emergency handoff is uncertain and the parent cannot travel.",
    "prompt": "How do you help the parent and keep the center covered?",
    "options": [
      {
        "text": "Tell hospital social work about the travel barrier. Name a liaison and maintain classroom coverage.",
        "level": 2,
        "why": "The hospital and program have named people to coordinate the handoff while remaining children keep their coverage."
      },
      {
        "text": "Maintain classroom coverage and update the hospital about the parent's travel difficulty. Leave coordination of the next handoff unassigned.",
        "level": 1,
        "why": "Telling the hospital about the transport barrier helps. Nobody is assigned to confirm the next contact or handoff."
      },
      {
        "text": "Assume the center has obtained temporary medical consent authority because the parent cannot get to the hospital, and tell the hospital to proceed under that assumption.",
        "level": 0,
        "why": "A parent's inability to travel does not by itself transfer medical consent authority to the center."
      }
    ],
    "paths": {
      "repair": {
        "options": {
          "0": {
            "text": "Call the receiving clinician to confirm who has the child. Connect the family with hospital social work.",
            "why": "First establish the child’s handoff. Hospital social work can address the travel barrier while the program maintains qualified coverage."
          }
        }
      }
    }
  },
  "C4Q02": {
    "correctLead": "You follow the child's emergency plan, but staff disagree on what happened before the episode.",
    "repairLead": "The child is safe for the moment, but the team has inconsistent descriptions of the event.",
    "prompt": "What should you tell the medical team about the episode?",
    "options": [
      {
        "text": "Give clinicians the plan and each witness's account. Mark estimated times.",
        "level": 2,
        "why": "Clinicians receive the known baseline, observed episode and uncertainty needed to interpret the child's change."
      },
      {
        "text": "Give the clinician the plan and the first witness’s timing. Leave out the other witness’s conflicting estimate.",
        "level": 1,
        "why": "The clinician receives part of the history. Knowing which timing is uncertain and who saw each change helps the clinician interpret the episode."
      },
      {
        "text": "Delay any urgent medical assistance until the staff agree on a single explanation for the episode, then submit that consensus as if it were a confirmed diagnosis.",
        "level": 0,
        "why": "Waiting for a consensus can delay urgent care and produce a diagnosis no witness is qualified to confirm."
      }
    ]
  },
  "C4Q03": {
    "correctLead": "The child received emergency care. At the shift change, a substitute asks for the allergy plan. Nobody on duty can show them where it is.",
    "repairLead": "The child has received urgent care, and staff cannot locate the approved emergency plan.",
    "prompt": "What would you ask the incoming staff to demonstrate?",
    "options": [
      {
        "text": "Have incoming staff locate the current allergy plan and demonstrate who gives the medication and who calls 911.",
        "level": 2,
        "why": "The immediate emergency was handled. A demonstration shows whether the next shift can locate the plan and act on its assigned roles."
      },
      {
        "text": "Show incoming staff where the plan is kept and record who attended the briefing.",
        "level": 1,
        "why": "Showing staff where to find the plan improves access. A rehearsal should verify they can retrieve it during a real transition."
      },
      {
        "text": "Replace the clinician's allergy response plan with a simplified staff-created version based on recent practice, and avoid contacting the child's medical team.",
        "level": 0,
        "why": "An improvised replacement can conflict with the child's authorized clinical instructions."
      }
    ]
  },
  "C4Q04": {
    "correctLead": "You prevent unauthorized medication administration, but the parent insists the text message should be enough.",
    "repairLead": "The parent asks what documentation is still needed. The director cannot yet verify all instructions or the caregiver's authority to give the dose.",
    "prompt": "How do you handle the dose and update the family?",
    "options": [
      {
        "text": "Hold the unverified dose. Check orders and consent, update the parent and escalate urgent symptoms.",
        "level": 2,
        "why": "The order and authorization tell you what can be given and by whom. Seek help promptly if the child’s symptoms become urgent."
      },
      {
        "text": "Hold the dose while the director checks the documented instructions. Leave the family without an update on the delay.",
        "level": 1,
        "why": "Holding an unverified dose is appropriate. The family needs a clear update and prompt escalation if the child's condition requires it."
      },
      {
        "text": "Ask a colleague to give the dose without documenting it.",
        "level": 0,
        "why": "An undocumented dose from another employee bypasses the same unresolved authorization and recordkeeping questions."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Tell the parent which order or authorization is missing. Keep the dose on hold while you obtain it.",
            "why": "The dose was already withheld. Identifying the missing authorization helps the family and prescriber resolve it. Urgent symptoms still need prompt medical attention."
          }
        }
      }
    }
  },
  "C4Q05": {
    "correctLead": "You correct the handoff language, but the clinician asks for an exact symptom timeline.",
    "repairLead": "The clinician asks staff to distinguish the child's usual presentation from what actually changed today.",
    "prompt": "What details will help the clinician understand what changed?",
    "options": [
      {
        "text": "Report changes from baseline, when staff saw them and what they did.",
        "level": 2,
        "why": "The clinician can distinguish baseline from change and trace reported symptoms to the people who observed them."
      },
      {
        "text": "Report the observed symptoms and the action staff took. Leave out which times are estimates and how this differs from the child's baseline.",
        "level": 1,
        "why": "Symptoms and actions help. Without baseline or timing uncertainty, the clinician may misunderstand how quickly the change developed."
      },
      {
        "text": "Invent precise timings from memory instead of explaining uncertainty.",
        "level": 0,
        "why": "Invented times create false precision in a clinical handoff."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Give the times staff actually recorded and name which changes were only estimated.",
            "why": "The clinician already has a factual handoff. Distinguishing timestamps from estimates answers the request for greater precision."
          }
        }
      }
    }
  },
  "C4Q06": {
    "correctLead": "You secure the gate, but an agency asks what staff learned from the near miss.",
    "repairLead": "The gate is latched now, but substitutes still do not know the individual elopement plan.",
    "prompt": "At the next handoff, how will you check that the substitute knows the plan?",
    "options": [
      {
        "text": "Check the latch. Watch the substitute demonstrate positioning and headcount at handoff.",
        "level": 2,
        "why": "Securing the gate addresses today's risk. A demonstrated handoff checks that substitute staff can implement the plan next time."
      },
      {
        "text": "Check the latch and brief the substitute before the next transition. Close the follow-up after the substitute acknowledges the briefing.",
        "level": 1,
        "why": "A briefing improves awareness, but acknowledgment alone cannot show that the substitute can carry it out."
      },
      {
        "text": "Keep the plan from substitutes to protect confidentiality, even when needed for care.",
        "level": 0,
        "why": "Withholding information needed for direct care leaves the substitute unprepared to protect the child."
      }
    ],
    "paths": {
      "preferred": {
        "prompt": "What evidence can you give the agency about the next handoff?",
        "options": {
          "0": {
            "text": "Show the agency the near-miss record and what you observed at the next gate handoff.",
            "why": "The gate was secured. The agency is asking how the program checked whether staff changed their practice."
          },
          "1": {
            "text": "Send the near-miss record and the written gate rule, without checking a later handoff.",
            "why": "The agency can see what happened and what staff were told. It still lacks evidence of what staff do during a transition."
          }
        }
      }
    }
  },
  "C4Q07": {
    "correctLead": "You arrange safe closing coverage, but the parent is still unreachable after the usual contacts fail.",
    "repairLead": "The child remains in care well past closing with no confirmed authorized pickup.",
    "prompt": "Who will stay with the child, and how will you arrange pickup?",
    "options": [
      {
        "text": "Keep qualified coverage, activate the late-pickup plan and verify authority before release.",
        "level": 2,
        "why": "Named coverage, escalation and a verified receiving adult protect the child throughout the delay."
      },
      {
        "text": "Arrange qualified closing coverage and continue attempts to reach authorized adults. Leave the next escalation decision unassigned.",
        "level": 1,
        "why": "Someone is supervising the child and calling the contacts. Decide who will make the next call and when."
      },
      {
        "text": "Release the child to a familiar neighbor whose pickup authority has not been verified.",
        "level": 0,
        "why": "Familiarity with a neighbor does not establish authority to take the child."
      }
    ],
    "selectionRoutes": {
      "preferred": {
        "E": "preferred-after-pickup"
      }
    },
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Assign the closing supervisor to stay with the child and carry out the next step in the late-pickup plan.",
            "why": "The usual contact attempts have failed. A named supervisor keeps care continuous and owns the next escalation."
          }
        }
      },
      "preferred-after-pickup": {
        "lead": "The listed contact you called arrives, shows matching photo ID, and signs the child out. The next morning the parent asks who collected the child and how to change the backup arrangement.",
        "prompt": "What do you review with the parent?",
        "options": {
          "0": {
            "text": "Show the parent the pickup time and verified sign-out. Review which contacts they want listed for next time.",
            "why": "The child has already left with an authorized adult. The record explains the handoff and the family can update the plan."
          },
          "1": {
            "text": "Tell the parent the contact arrived and leave the written pickup record and contact list for another day.",
            "why": "The parent gets an account of the handoff but no chance to verify the recorded details or update the list."
          },
          "2": {
            "text": "Remove the authorized contact from the list without discussing the change with the parent.",
            "why": "The verified pickup did not revoke the adult’s authority. Changes to the list need the family’s instructions."
          }
        }
      }
    }
  },
  "C5Q01": {
    "correctLead": "You create a qualified backup plan, but the next week the backup is also delayed.",
    "repairLead": "The attendance plan breaks down again despite earlier warnings.",
    "prompt": "The first family is at the door. What do you check before accepting the child?",
    "options": [
      {
        "text": "Check who's present. Hold admissions until a qualified opener or backup arrives.",
        "level": 2,
        "why": "An actual opening check lets the director adjust admissions or obtain qualified relief before another gap develops."
      },
      {
        "text": "Require employees to sign the attendance policy again and assume that a written acknowledgment prevents future gaps.",
        "level": 1,
        "why": "Acknowledgments can clarify expectations. They do not show who physically arrived or arrange backup coverage."
      },
      {
        "text": "Tell employees to solve all coverage gaps without management involvement.",
        "level": 0,
        "why": "Delegating the entire problem leaves nobody accountable for verifying adequate opening coverage."
      }
    ]
  },
  "C5Q02": {
    "correctLead": "You add sensory supports, but another teacher says they are unfair to the rest of the class.",
    "repairLead": "The child's needs are better understood, but staff disagree on how to adjust transitions.",
    "prompt": "What should the team try at the next transition?",
    "options": [
      {
        "text": "Keep the sensory supports. Observe the transition and assign each adult a role.",
        "level": 2,
        "why": "The team can use observations of the child's participation to choose supports and make them consistent across staff."
      },
      {
        "text": "Ask the aide to use the supports independently while the rest of the team follows its usual routine.",
        "level": 1,
        "why": "The aide can help today. Without a shared approach, the child’s access depends on which adult is present."
      },
      {
        "text": "Exclude the child from transitions rather than evaluate accommodations.",
        "level": 0,
        "why": "Exclusion removes the opportunity to learn whether an adjustment would allow successful participation."
      }
    ],
    "paths": {
      "repair": {
        "options": {
          "0": {
            "text": "Try the child’s sensory support during a transition. Assign the aide to record how the child participates.",
            "why": "An observed trial gives the team information about this child without assuming the disputed adjustment was already in place."
          },
          "1": {
            "text": "Ask the aide to record what overwhelms the child and leave the proposed adjustment for next month.",
            "why": "The observations may help, but the child faces the next transition without a trial of the proposed support."
          }
        }
      }
    }
  },
  "C5Q03": {
    "correctLead": "The child has a verified medication arrangement at the center today. The school asks for a meeting before the next transfer between programs.",
    "repairLead": "The child is at the center. The family and school still disagree about who will bring the prescribed injector and plan to the next handoff.",
    "prompt": "What should the director coordinate next?",
    "options": [
      {
        "text": "Name who brings the prescribed injector and plan, and who checks both at each handoff.",
        "level": 2,
        "why": "The family and authorized staff can trace the child’s medication and plan across settings. A named receiver can flag a missing item immediately."
      },
      {
        "text": "Let the school decide whether to use the medical plan and notify the family that the center cannot get involved.",
        "level": 1,
        "why": "The school has a role, but ending the center's involvement leaves an unresolved gap between the two settings."
      },
      {
        "text": "Create a replacement medical protocol without clinical authorization.",
        "level": 0,
        "why": "A staff-created medical protocol can contradict the child's authorized clinical plan."
      }
    ]
  },
  "C5Q04": {
    "correctLead": "You arrange an inclusive outing, but staff raise a genuine supervision concern about the route.",
    "repairLead": "The outing is approaching. The director has yet to confirm both accessible transport and enough qualified supervision.",
    "prompt": "What must be in place before this child can join the outing?",
    "options": [
      {
        "text": "Name the trip supervisor. Confirm transport and AAC access before departure.",
        "level": 2,
        "why": "The director verifies transport, communication support and actual supervision before committing to an inclusive trip."
      },
      {
        "text": "Hold the trip while you confirm qualified coverage. Leave the transport plan and communication access for the next planning meeting.",
        "level": 1,
        "why": "Holding the trip protects immediate safety. Coverage alone cannot establish that the child can travel, communicate and participate."
      },
      {
        "text": "Cancel the child's participation without exploring reasonable adjustments.",
        "level": 0,
        "why": "Removing the child from the trip before checking adjustments repeats the pattern the director is addressing."
      }
    ],
    "paths": {
      "preferred": {
        "prompt": "How do you address the concern about this particular route?",
        "options": {
          "0": {
            "text": "Walk the route with the assigned adult. Confirm how the child will use their AAC at the difficult transition.",
            "why": "An adult and communication support were already named. Checking the actual route tests whether both will be available where the concern arose."
          }
        }
      }
    }
  },
  "C5Q05": {
    "correctLead": "You assigned a reviewer and checked one handoff. On another shift, an inspector finds that the same step was missed again.",
    "repairLead": "Another inspection finds the same handoff omission. The inspector asks how management checked practice after the last finding.",
    "prompt": "The inspector wants to know what staff do differently now. What could you show them?",
    "options": [
      {
        "text": "Observe an actual emergency handoff, then check the same step on another shift.",
        "level": 2,
        "why": "Observation after coaching tests whether the missing handoff step happens on the job."
      },
      {
        "text": "Require signatures on another policy memo, then mark the repeated deficiencies resolved in the program files.",
        "level": 1,
        "why": "Signatures show that staff saw the memo. Closing the finding requires evidence that practice changed."
      },
      {
        "text": "Adjust inspection records instead of correcting the process.",
        "level": 0,
        "why": "Changing the records leaves the recurring handoff and food-storage problems in place."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Show the first check, coach the missed step on this shift, and return to observe it.",
            "why": "One successful observation did not establish that the correction reached the other shift. The next observation shows whether the coached step is occurring."
          }
        }
      }
    }
  },
  "C5Q06": {
    "correctLead": "The learner completes the coached reporting step without a prompt. The director now needs to know whether that skill carries into a different situation.",
    "repairLead": "The quiz results look strong, but several learners hesitate during the unfamiliar role play.",
    "prompt": "How will you check whether the directors can use the reporting procedure on the job?",
    "options": [
      {
        "text": "Use an unfamiliar reporting case, then observe a comparable decision in supervised practice.",
        "level": 2,
        "why": "A fresh case gives the directors a chance to apply the rule. A later observation shows whether they use it on the job."
      },
      {
        "text": "Increase the quiz passing threshold and issue certificates to employees who meet it without observed practice.",
        "level": 1,
        "why": "A higher threshold may change who passes the quiz, but it adds no evidence about behavior in a role play or at work."
      },
      {
        "text": "Issue certificates based only on satisfaction ratings.",
        "level": 0,
        "why": "Ratings tell you how participants felt. To check whether they can act, watch them handle a new reporting case."
      }
    ]
  },
  "C5Q07": {
    "correctLead": "You return the child's communication device. At the next transition, a substitute puts it on a high shelf to get everyone out the door faster.",
    "repairLead": "Staff say the device should be available, but you see the child reach for it as the group moves outside. It's still on a shelf in the classroom.",
    "prompt": "What would you do before the next transition?",
    "options": [
      {
        "text": "Return the AAC device. Watch how the substitute keeps it accessible at handoff.",
        "level": 2,
        "why": "Keeping the child's communication available and briefing each responsible adult protects access when routines and staff change."
      },
      {
        "text": "Return the device to the child and coach today's substitute privately. Leave the next substitute's handoff as it is.",
        "level": 1,
        "why": "The child regains their device today. The same problem can recur if the next substitute receives no instruction."
      },
      {
        "text": "Expect the child to communicate without the authorized support until staff have time.",
        "level": 0,
        "why": "Waiting for a quieter moment leaves the child unable to use their usual communication support during the transition itself."
      }
    ]
  },
  "C6Q01": {
    "correctLead": "The caregiver defends the negative label by referring to the child’s history. You have the original report and the caregiver’s account of the toy dispute.",
    "repairLead": "The family challenges the unequal incident notes. You have the original report and accounts of what each child did.",
    "prompt": "How will you check whether staff are writing fairer reports?",
    "options": [
      {
        "text": "Compare the report with witness accounts. Observe a similar transition and coach the teacher on any differences you notice.",
        "level": 2,
        "why": "Comparable incidents and observed responses let the director identify whether different labels lead to different treatment."
      },
      {
        "text": "Have teachers sign the revised incident-report policy, then wait until next month's team meeting to evaluate the reports.",
        "level": 1,
        "why": "A signed policy records receipt, but waiting to review actual reports leaves the reporting disparity unchecked."
      },
      {
        "text": "Ban further reports about the child until the family is satisfied.",
        "level": 0,
        "why": "Suppressing further reports hides incidents and prevents a fair comparison of staff decisions."
      }
    ]
  },
  "C6Q02": {
    "correctLead": "The notes now describe what each child did. During the next transition, the same child still receives more warnings.",
    "repairLead": "A second observer reports that the two children receive different numbers of warnings during similar transitions.",
    "prompt": "How could you check whether the same pattern happens again?",
    "options": [
      {
        "text": "Have a second observer compare adult responses during similar transitions.",
        "level": 2,
        "why": "A second observer can compare what each child did with how adults responded under similar conditions."
      },
      {
        "text": "Ask the original teacher to explain repeated warnings at the next team meeting before observing classroom transitions.",
        "level": 1,
        "why": "Hearing the teacher's explanation is useful, but it cannot substitute for observing the pattern independently."
      },
      {
        "text": "Conclude the family is to blame for the child's reactions.",
        "level": 0,
        "why": "There is no evidence that the family caused the difference in adult warnings."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Have another observer record each child’s actions and the adult’s warnings during comparable transitions.",
            "why": "The labels changed, but the warning pattern persists. An independent observation provides comparable examples for coaching."
          }
        }
      },
      "repair": {
        "options": {
          "0": {
            "text": "Review the observer’s notes with the teacher and practice a consistent response to the same behavior.",
            "why": "A second observer has already documented the difference. Use those examples to coach the next transition and check whether the warnings change."
          },
          "1": {
            "text": "File the observer’s notes and ask the teacher for their explanation at next month’s meeting.",
            "why": "The notes are preserved, but the teacher receives no coaching before the next transition."
          }
        }
      }
    }
  },
  "C6Q03": {
    "correctLead": "The family agrees to a new pickup plan, but the schedule changes again next week.",
    "repairLead": "The family disputes a late fee and says nobody tried their alternate contact. The director has yet to check the call record.",
    "prompt": "How do you enforce the rule fairly?",
    "options": [
      {
        "text": "Check the call log, pickup rule and how comparable exceptions were handled.",
        "level": 2,
        "why": "The director can apply a known rule consistently and verify whether staff used the agreed means of contact."
      },
      {
        "text": "Temporarily waive late pickup charges for one family without checking how the policy applies to comparable families.",
        "level": 1,
        "why": "A waiver may resolve one bill, but an unexplained exception can produce unequal treatment across similar cases."
      },
      {
        "text": "Issue a neglect warning automatically after any second late pickup.",
        "level": 0,
        "why": "A second late pickup alone does not establish neglect."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Review their pickup plan and use the same criteria for comparable exceptions.",
            "why": "The schedule has changed again. The existing plan and the program’s exception criteria give both parties a fair basis for the next arrangement."
          },
          "1": {
            "text": "Change this family’s arrangement without checking how similar schedule changes were handled.",
            "why": "The revised plan may help this family. Without a consistent basis, comparable families may receive different treatment."
          }
        }
      }
    }
  },
  "C6Q04": {
    "correctLead": "On your first call the family asked for Spanish by phone. The next meeting time goes out by translated email only, and the parent misses the invitation.",
    "repairLead": "The parent misunderstood the child's meeting time and missed another conference.",
    "prompt": "How will you know the parent received and understood the meeting invitation?",
    "options": [
      {
        "text": "Call in the family's preferred language and confirm the meeting time together.",
        "level": 2,
        "why": "A direct call in the requested language and mode lets the director confirm both receipt and understanding."
      },
      {
        "text": "Mark the translated email as completed family outreach and wait for a reply instead of placing the requested phone call.",
        "level": 1,
        "why": "A translated email improves language access for some readers, but it does not meet this family's request for a call."
      },
      {
        "text": "Require the child to translate the teacher's evaluation.",
        "level": 0,
        "why": "Using the child to interpret their own evaluation compromises privacy and reliable communication."
      }
    ]
  },
  "C6Q07": {
    "correctLead": "During the next transition, the adult assigned to the doorway is called away. Another child is nearly injured before staff close the gap.",
    "repairLead": "A family calls again about exclusion just as another child is nearly injured at the doorway. Staff report a gap in qualified coverage.",
    "prompt": "What do you need to cover immediately, and what should you rehearse?",
    "options": [
      {
        "text": "Cover the doorway now. Rehearse the child's revised plan before the next transition.",
        "level": 2,
        "why": "The director addresses the immediate staffing hazard and checks that the child's individual supports can be delivered safely."
      },
      {
        "text": "Restore supervision now and record the near miss. Defer reviewing the child's support plan until the regular staffing meeting.",
        "level": 1,
        "why": "The immediate risk is contained. Deferring the support review can leave the next transition exposed to the same hazard."
      },
      {
        "text": "Remove the child solely because the other parents threaten to leave.",
        "level": 0,
        "why": "Other families' threats do not establish that exclusion is appropriate for this child."
      }
    ],
    "paths": {
      "repair": {
        "options": {
          "0": {
            "text": "Put qualified coverage at the doorway now. Review the child’s plan before the next transition.",
            "why": "The immediate staffing gap needs attention. The team can then decide which supports to change and rehearse them."
          }
        }
      }
    }
  },
  "C6Q08": {
    "correctLead": "Your review found a difference in reporting rates. Staff disagree about whether the underlying incidents were comparable.",
    "repairLead": "A teacher submits another report with vague negative labels. You have the original notes and the program’s reporting criteria.",
    "prompt": "What should you check before interpreting the difference in rates?",
    "options": [
      {
        "text": "Compare rates, severity and original observations before drawing conclusions about staff decisions.",
        "level": 2,
        "why": "The rates show you where to look. Compare similar incidents and ask what staff observed before drawing conclusions."
      },
      {
        "text": "Set a numerical target for equal reports regardless of actual conduct.",
        "level": 0,
        "why": "A numerical quota could hide real incidents while leaving biased staff judgments unchanged."
      },
      {
        "text": "Monitor new reports for a month, then decide whether to review prior records.",
        "level": 1,
        "why": "New observations may help. Existing reports already offer evidence about how severity and staff practices affected the counts."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Compare incidents of similar severity and check what staff observed and recorded in each room.",
            "why": "The rate difference is already known. Comparable original observations can show whether different reporting decisions contributed to it."
          }
        }
      },
      "repair": {
        "prompt": "How should the director review this report?",
        "options": {
          "0": {
            "text": "Ask what the teacher saw. Compare their account with similar incident records.",
            "why": "This report needs observable details before it can support a fair comparison across children or classrooms."
          }
        }
      }
    }
  },
  "C6Q10": {
    "correctLead": "The family accepted help. At pickup today, a teacher sees an adult strike the child and observes a fresh mark on the child's face.",
    "repairLead": "A teacher saw an adult strike the child at pickup and noticed a fresh mark. A colleague worries that reporting it would repeat the earlier unfair assumptions about the family.",
    "prompt": "What should the director do with the teacher's firsthand account?",
    "options": [
      {
        "text": "Keep the child safe. Call child protective services or police now and identify what the teacher witnessed.",
        "level": 2,
        "why": "The firsthand account and fresh mark give specific grounds for an immediate report. Document the source and complete the required written follow-up."
      },
      {
        "text": "Wait until the director proves abuse occurred before allowing any report.",
        "level": 0,
        "why": "Requiring proof before a report can obstruct the response to reasonable suspicion."
      },
      {
        "text": "Protect the child, report the strike and log the call. Ask the witness for details at the end of the shift.",
        "level": 1,
        "why": "The immediate protection and report are appropriate. The teacher can give a firsthand account now while the details are fresh."
      }
    ]
  },
  "C6Q12": {
    "correctLead": "Staff can now describe the different supports each child received. One child is still being left out of activities during the next transition.",
    "repairLead": "A review finds that one child continues to be excluded while the other is offered regulation and communication supports.",
    "prompt": "How can you check whether both children received a fair review?",
    "options": [
      {
        "text": "Compare both children's risks and supports. Review exclusions and observe the next transition.",
        "level": 2,
        "why": "Reviewing the actual support, risk and response over time can reveal unequal treatment between otherwise comparable cases."
      },
      {
        "text": "Record identical consequences for both children regardless of their support needs.",
        "level": 0,
        "why": "Identical consequences can ignore meaningful differences in risk, communication and support needs."
      },
      {
        "text": "Ask staff for a future plan but leave existing restrictions untouched.",
        "level": 1,
        "why": "Planning future supports may help, but restrictions already affecting a child still need review."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Observe support at the next transition and reassess the exclusion.",
            "why": "The differences in supports have already been identified. Direct observation tests whether the current restrictions still have an individualized safety basis."
          }
        }
      }
    }
  }
};

// All variants retain the same option indices and quality levels for saved learners.
function resolveQuestionFollowup(id,quality,selection){
 const node=window.COMPASS_QUESTION_FOLLOWUPS[id];
 if(!node)return null;
 const base=quality===2?'preferred':'repair';
 const route=node.selectionRoutes?.[base]?.[selection]||base;
 const changes=node.paths?.[route];
 return {
  route,
  lead:changes?.lead??(base==='preferred'?node.correctLead:node.repairLead),
  prompt:changes?.prompt??node.prompt,
  options:node.options.map((option,index)=>({...option,...changes?.options?.[index]}))
 };
}
