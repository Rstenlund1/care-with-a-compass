/* Public formative follow-ups. Preserve question IDs and option indices for saved learners. */
window.COMPASS_QUESTION_FOLLOWUPS={
  "C1Q01": {
    "correctLead": "The floater has the group, and you have checked on the child and spoken privately with the caregiver. The caregiver says they may quit unless you restore their assignment.",
    "repairLead": "A second caregiver raises a concern about the employee's tone. The employee wants to know whether they will keep their assignment.",
    "prompt": "What do you do before confirming who will take the group?",
    "options": [
      {
        "text": "Have the floater take over while you check on the child and speak privately with the caregiver.",
        "level": 2,
        "why": "Private follow-up gives the employee a chance to explain while a named adult protects the child."
      },
      {
        "text": "Ask the lead teacher to observe the caregiver until you can meet privately at the end of the shift.",
        "level": 1,
        "why": "The lead teacher can observe, but the caregiver stays in charge of the group until the shift ends."
      },
      {
        "text": "Tell the caregiver that you’ll dismiss them if they question your decision about the assignment.",
        "level": 0,
        "why": "A threat tells the caregiver nothing about how you’ll decide whether they can return to the group."
      }
    ],
    "paths": {
      "preferred": {
        "prompt": "What do you tell the caregiver about returning to the group?",
        "options": {
          "0": {
            "text": "Keep the floater with the group while you and the caregiver agree on what needs to change before they return.",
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
        "text": "Give the parent a clean copy with the corrected time and discard the original entry.",
        "level": 0,
        "why": "Replacing the source removes the evidence needed to explain the discrepancy to the parent."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Show the parent their child’s original entry and dated correction, explaining how you verified the time.",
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
        "text": "Check the medication update against the child’s plan and assign someone to read it back at each handoff.",
        "level": 2,
        "why": "The team checks the instruction that could be missed and agrees who will verify receipt on the next shift."
      },
      {
        "text": "Ask the lead teacher to read back today’s update and let each shift work out who handles future changes.",
        "level": 1,
        "why": "Someone checks today’s instruction. Tomorrow’s team may still assume someone else is doing it."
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
            "text": "Ask one caregiver to give the update and the other to read it back while you listen.",
            "why": "You can hear whether both caregivers understand the new instruction before the shift changes."
          },
          "1": {
            "text": "Have the lead teacher read back today’s change and let the next shift decide who will do it tomorrow.",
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
        "text": "Arrange qualified relief now and compare each caregiver’s assignments and missed breaks before the next shift.",
        "level": 2,
        "why": "The handoff addresses the current strain. Comparing actual assignments shows whether the same caregiver repeatedly carries the heaviest load."
      },
      {
        "text": "Meet with both employees about respectful communication, but leave workloads unchanged until next month's staffing review.",
        "level": 1,
        "why": "A private discussion may reduce tension. The exhausted caregiver still needs a workable relief arrangement today."
      },
      {
        "text": "Give the caregiver a written warning for leaving the tables unset and discuss the schedule later.",
        "level": 0,
        "why": "The caregiver stayed with a child who needed one-to-one support. Check who was available to relieve them before judging the unfinished setup."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Have a qualified colleague take over now and find out what kept the relief teacher from getting there.",
            "why": "The schedule already named a relief teacher. Another assignment may have kept that teacher from arriving."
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
        "text": "Have the teacher stay until a qualified colleague takes over, then arrange backup for next Tuesday’s overlap.",
        "level": 2,
        "why": "The director can support the educator's studies once actual qualified coverage is arranged in both rooms."
      },
      {
        "text": "Keep the educator in their room today and promise to look at next Tuesday’s roster later.",
        "level": 1,
        "why": "Today’s group stays covered. The same overlap can recur without a named relief assignment for next Tuesday."
      },
      {
        "text": "Ask the floater to move back and forth between the two rooms until the other teacher returns.",
        "level": 0,
        "why": "One employee cannot supervise both classrooms at the same time."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Keep the floater in one room and have another qualified teacher take over the second group before anyone leaves.",
            "why": "The schedule has changed. Each group needs a qualified adult who can stay with the children."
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
        "text": "Arrange qualified relief while you speak privately with the employee about the duties they can safely handle.",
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
            "text": "Keep the relief teacher with the toddlers while you agree privately on duties for today and when to check back.",
            "why": "The employee knows what you need them to do today and when you’ll review their readiness to supervise alone."
          },
          "1": {
            "text": "Keep the relief teacher with the toddlers and let whoever opens tomorrow decide on the next assignment.",
            "why": "Today’s children stay supervised. Nobody has been assigned to assess readiness for the next shift."
          }
        }
      }
    }
  },
  "C2Q01": {
    "correctLead": "You saved the footage and made the required reports. At pickup a parent asks, “Did the employee do it?”",
    "repairLead": "By pickup, you’ve confirmed that the footage is safe, the agencies have the reports and a qualified caregiver has taken over. A parent asks who is supervising their child.",
    "prompt": "What can you tell the parent today?",
    "options": [
      {
        "text": "Tell the parent who is supervising their child today without speculating about the allegation.",
        "level": 2,
        "why": "The family can hear what protects children now without hearing an allegation presented as a finding."
      },
      {
        "text": "Give the parent a time for an update and decline to discuss today’s supervision.",
        "level": 1,
        "why": "An update time helps the family plan. They can also be told who has taken responsibility for their child now."
      },
      {
        "text": "Tell all the families at pickup that you believe the employee struck the child.",
        "level": 0,
        "why": "Declaring guilt publicly risks identifying people and prejudging facts still being investigated."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Explain that the investigation is still open, who is supervising their child and when you’ll check back.",
            "why": "The parent gets verified information about their child while investigators assess the allegation."
          }
        }
      }
    }
  },
  "C2Q02": {
    "correctLead": "After you respond to the concerns about the child’s safety, another family accuses you of targeting unhoused parents.",
    "repairLead": "The child’s parent asks what worried staff and whether the family’s housing influenced your decision. You learn that nobody has called child welfare yet.",
    "prompt": "What should guide your response to the allegation of bias?",
    "options": [
      {
        "text": "Document observations, offer family support and report any concern that meets the threshold.",
        "level": 2,
        "why": "Specific observations give the director a basis for action and allow the family to challenge assumptions about housing."
      },
      {
        "text": "Offer a private meeting about housing resources and make a note to review the safety concerns later.",
        "level": 1,
        "why": "The meeting may help the family. The immediate danger still needs to be reported."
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
            "text": "Call county child welfare now about today’s danger, then meet privately with the parent to discuss what staff observed.",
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
        "text": "Keep the original records and contact the family privately to explain what you’ve verified.",
        "level": 2,
        "why": "Preserving the original material supports review. A private factual response gives the family a contact without exposing confidential information."
      },
      {
        "text": "Reassure the whole parent group about center safety and leave the specific concerns to licensing.",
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
    "correctLead": "A qualified caregiver has taken over and you’ve made the report. Staff are debating possible dismissal in the break room. The child’s family asks what you’ve done to protect their child.",
    "repairLead": "Staff are debating the allegation in the break room. A family asks what temporary protections are in place.",
    "prompt": "How do you address the staff conversation and the family’s question?",
    "options": [
      {
        "text": "Stop the speculation, keep the original accounts for investigators and tell the family privately who is supervising their child.",
        "level": 2,
        "why": "The family can hear how you’re protecting their child while investigators review the original accounts."
      },
      {
        "text": "Keep the reassignment in place and stop the gossip, but wait until the investigation ends to update the family.",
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
            "text": "Arrange safe coverage and stop the gossip, but wait for the staff meeting to decide who should report.",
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
        "text": "Keep the caregiver assigned while you speak privately with the parent about any specific conduct that worries them.",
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
            "text": "Keep the caregiver assigned and explain to the parent how you would check any specific concern about care.",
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
            "text": "Keep the caregiver assigned, document the staff member’s concern and ask the parent privately what they observed.",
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
        "text": "Tell families who is caring for the children today and when they can expect an update without sharing personnel details.",
        "level": 2,
        "why": "Families learn how children are protected and who will update them without obtaining confidential information about the employee."
      },
      {
        "text": "Ask families to trust that the program has followed its policy and decline to discuss even verified safety steps.",
        "level": 1,
        "why": "Protecting personal details matters. General reassurance withholds process information the director could share."
      },
      {
        "text": "Name the employee and tell families you’re convinced the allegation is true.",
        "level": 0,
        "why": "Naming an employee and declaring guilt treats an unresolved allegation as established."
      }
    ]
  },
  "C2Q07": {
    "correctLead": "You stopped the questioning and called child welfare. One staff member wrote down the child’s words and another added guesses about what happened in a separate note.",
    "repairLead": "The teacher brings the child’s account and another staff member’s speculative notes. The child welfare call is still pending.",
    "prompt": "What should happen to the records?",
    "options": [
      {
        "text": "Keep both original notes and add a dated explanation separating firsthand observations from the writer’s guesses.",
        "level": 2,
        "why": "Original notes stay available, while dated corrections show which details were observed and which were interpretations."
      },
      {
        "text": "Keep both originals and ask each writer to sign and date their account without clarifying the assumptions.",
        "level": 1,
        "why": "The signatures show who wrote each note. They don’t tell investigators whether the writer saw something or inferred it."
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
            "text": "Call child welfare now and keep both accounts, making clear which words came directly from the child.",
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
        "text": "Confirm who can cover the appointment, record actual arrival times and arrange a qualified backup for tomorrow.",
        "level": 2,
        "why": "You can cover today’s absence, address repeated lateness with accurate records and check who will be there tomorrow."
      },
      {
        "text": "Stay with the group during today’s appointment and put the opening schedule on the agenda for the next meeting.",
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
            "text": "Stay with the group today and have families wait tomorrow until a qualified teacher is ready to take over.",
            "why": "You can supervise today’s group. Tomorrow, staff need to know when they can safely welcome families if the opener is late again."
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
    "correctLead": "The thirteenth child is still with their parent. The parent says a few minutes over the limit won’t hurt anyone.",
    "repairLead": "At the next opening, one qualified teacher has 12 children. A family is still at the door with a thirteenth child. No qualified relief has arrived.",
    "prompt": "What do you tell the family at the door?",
    "options": [
      {
        "text": "Ask families to stay with arriving children until a qualified teacher joins the group or a child leaves.",
        "level": 2,
        "why": "The teacher already has 12 children. Each family needs to know when a teacher can take responsibility for their child."
      },
      {
        "text": "Ask this parent to wait while you call for relief and let the next families follow the usual check-in routine.",
        "level": 1,
        "why": "Today's arriving child is safe with their parent. Without an intake plan, the next family could enter before relief arrives."
      },
      {
        "text": "Tell the parent they can leave their child now because you expect a second teacher in a few minutes.",
        "level": 0,
        "why": "The children would be over the stated limit throughout those minutes."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Explain why the child needs to stay with their parent and tell them when you’ll have a staffing update.",
            "why": "The thirteenth child has not been admitted. The parent gets a concrete update while the teacher keeps the existing group."
          }
        }
      }
    }
  },
  "C3Q03": {
    "correctLead": "You’ve checked the room limits and staffing. The enrollment team has already offered more places than you can provide.",
    "repairLead": "The enrollment team advertised openings before verifying age-group staffing and capacity.",
    "prompt": "How do you handle the offers that families have already received?",
    "options": [
      {
        "text": "Check the classroom limits and staffing for that age group, then call families whose offers you need to change.",
        "level": 2,
        "why": "A capacity check tied to children's ages and available staff gives the director reliable information to correct earlier offers."
      },
      {
        "text": "Pause new offers while you check the room’s capacity and discuss existing offers as families call you.",
        "level": 1,
        "why": "Pausing offers prevents new promises. Families already planning around a place still need a timely correction."
      },
      {
        "text": "Honor every offer by pooling the teachers across rooms as long as total enrollment stays within the site limit.",
        "level": 0,
        "why": "An overall site number does not establish that this classroom can safely and lawfully accept that age mix."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Call each family to confirm their child’s place or offer a spot on the waiting list if the room is full.",
            "why": "The room and staff have already been checked. Families now need accurate information about whether their child has a place."
          }
        }
      }
    }
  },
  "C3Q04": {
    "correctLead": "You’ve closed the affected rooms and arranged supervised pickup. A family arrives expecting to drop off their child.",
    "repairLead": "The water remains unavailable and staff disagree whether operations can continue.",
    "prompt": "How do you handle arrivals while the toilets and sinks are out of service?",
    "options": [
      {
        "text": "Pause admissions while you check with licensing about safe care and arrange supervised pickup if needed.",
        "level": 2,
        "why": "Children still need supervision while you check whether usable bathrooms and handwashing facilities are available."
      },
      {
        "text": "Pause admissions, supervise children already present, and notify families about the outage while awaiting a repair estimate.",
        "level": 1,
        "why": "Pausing intake and alerting families help, but a repair estimate cannot establish whether care can safely continue while facilities are unusable."
      },
      {
        "text": "Resume admissions once staff have enough bottled water for each classroom and let families know about the repair.",
        "level": 0,
        "why": "Bottled drinking water does not restore toilets or handwashing sinks."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Explain which rooms are closed and where staff are supervising children who are waiting for pickup.",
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
        "text": "Watch the substitute practice the evacuation with each child’s supports and record any obstacles you see.",
        "level": 2,
        "why": "A drill with the actual substitute and supports shows whether each child can use the plan."
      },
      {
        "text": "Email the revised plan to substitutes and have them confirm they’ve read it before the next drill.",
        "level": 1,
        "why": "Distribution creates a record of notice. It gives no evidence that substitutes can carry out the evacuation."
      },
      {
        "text": "Let children who need mobility or sensory support skip the drill and record the exemptions in their plans.",
        "level": 0,
        "why": "Excluding children from the drill hides the very barriers the plan needs to address."
      }
    ],
    "paths": {
      "repair": {
        "options": {
          "0": {
            "text": "Work with the child and assigned adult to find an accessible route, then practice it together during the next drill.",
            "why": "A route the child cannot use is the observed problem. Practicing the accessible route with the responsible adult tests whether the correction works."
          }
        }
      }
    }
  },
  "C3Q06": {
    "correctLead": "You’ve removed the unsafe food. An aide asks why you discarded two items but checked the third before deciding.",
    "repairLead": "Before snack, an aide shows you a shelf-stable package past its quality date and a refrigerated item left out at an unsafe temperature. The aide asks whether the same rule applies.",
    "prompt": "How do you help the aide decide which foods to use?",
    "options": [
      {
        "text": "Set the questionable food aside while you watch the aide check the dates and storage temperatures.",
        "level": 2,
        "why": "The director removes current hazards and watches whether staff can distinguish the different storage and labeling risks next time."
      },
      {
        "text": "Send staff the food storage rules and have each person initial a checklist to confirm they read them.",
        "level": 1,
        "why": "A signed acknowledgment records receipt of instructions. It does not show how the aide handles food in practice."
      },
      {
        "text": "Show the aide how to judge all foods, including infant formula, by the condition of the package and the smell.",
        "level": 0,
        "why": "An infant formula use-by date and the storage temperature of perishable food require different decisions from an ordinary quality date."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Ask the aide to walk you through each decision using the quality date, the formula use-by date and the temperature log.",
            "why": "Unsafe food was already removed. The demonstration shows whether the aide can distinguish quality dates, formula limits and unsafe storage."
          }
        }
      },
      "repair": {
        "options": {
          "0": {
            "text": "Set aside the food that got too warm and help the aide check the other package for damage and proper storage.",
            "why": "A passed quality date and unsafe refrigeration are different facts. The two items call for separate decisions under the program’s food-safety procedure."
          }
        }
      }
    }
  },
  "C3Q07": {
    "correctLead": "You correct the pickup record, but yesterday's log has several nicknames without times.",
    "repairLead": "You find another entry in yesterday’s sign-out log with a nickname and no departure time.",
    "prompt": "How would you fix yesterday's entries and today's pickup routine?",
    "options": [
      {
        "text": "Add verified corrections beside the original entries and show families how to sign out at today’s pickup.",
        "level": 2,
        "why": "Verified corrections preserve the integrity of earlier records, and clearer handoff instructions address why the errors recur."
      },
      {
        "text": "Keep the originals, ask families to confirm the missing details and put sign-out procedures on next month’s agenda.",
        "level": 1,
        "why": "Seeking accurate details protects the record. Waiting a month leaves staff without a corrected procedure at the next pickup."
      },
      {
        "text": "Replace the incomplete entries with new ones using each family’s usual pickup time to fill in the blanks.",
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
        "text": "Ask both families to stay with their children while you explain the capacity limit and help them find alternatives.",
        "level": 2,
        "why": "The arriving children stay with responsible adults until a safe placement is available, and the team addresses the enrollment conflict."
      },
      {
        "text": "Tell both families the center is full and ask them to try again tomorrow before you review the conflicting offers.",
        "level": 1,
        "why": "The immediate capacity limit is protected, but families still need follow-up on the conflicting offers."
      },
      {
        "text": "Change the attendance sheet to make room for both children and plan to reconcile the entries at closing.",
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
            "text": "Leave the absent child enrolled and ask the second family to wait until you confirm a child has signed out and left.",
            "why": "The first child is already in care. A space opens when a child actually leaves the center."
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
            "text": "Pause admissions and keep both children supervised while you arrange for an authorized adult to pick one up.",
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
    "repairLead": "The visitor shows you their credentials and asks for a folder of current records. A teacher thinks it may be in another room.",
    "prompt": "How should the center handle access and records?",
    "options": [
      {
        "text": "Verify the analyst’s credentials and help locate the folder while qualified teachers stay with the children.",
        "level": 2,
        "why": "The analyst can inspect required records while qualified staff continue supervising the children."
      },
      {
        "text": "Verify the analyst’s credentials and provide the records on hand, leaving the folder search for the next shift.",
        "level": 1,
        "why": "Verified access is a good start. Assign someone to find the missing records and tell the analyst when to expect them."
      },
      {
        "text": "Ask the analyst to wait while you change entries that don’t match the center’s other records.",
        "level": 0,
        "why": "Altering records before inspection conceals the condition the analyst is there to examine."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Give the analyst the available records and ask someone free of classroom duties to look for the folder.",
            "why": "You’ve already verified the analyst’s identity. The search can start right away while teachers stay with their groups."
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
    "correctLead": "You’ve confirmed who will stay with the child at the hospital. The parent now explains that they have no way to get there.",
    "repairLead": "The parent says they have no way to get to the hospital. You still need to confirm who will take over the child’s care there.",
    "prompt": "How do you help the parent and keep the center covered?",
    "options": [
      {
        "text": "Maintain classroom coverage and assign a staff member to contact the hospital social worker about the parent’s transportation.",
        "level": 2,
        "why": "The hospital social worker can discuss transportation options with the parent while qualified teachers stay with the children at the center."
      },
      {
        "text": "Keep the classrooms staffed and tell the hospital the parent can’t travel, leaving the next call to whoever is free.",
        "level": 1,
        "why": "The hospital knows the parent needs help getting there. Who on your team will call back to check on the arrangements?"
      },
      {
        "text": "Tell the hospital the center will give medical consent on the parent’s behalf because the parent can’t get there.",
        "level": 0,
        "why": "A parent's inability to travel does not by itself transfer medical consent authority to the center."
      }
    ],
    "paths": {
      "repair": {
        "options": {
          "0": {
            "text": "Keep classrooms staffed while you confirm who’s caring for the child and connect the parent with the hospital social worker.",
            "why": "Confirm who will stay with the child at the hospital before the caregiver returns to the center. The hospital social worker can help the parent explore transportation options."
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
        "text": "Give the medical team the child’s plan and both witnesses’ accounts, pointing out which times are estimates.",
        "level": 2,
        "why": "The plan tells the team about the child’s usual needs. Separate accounts show what each person saw and where the timing is uncertain."
      },
      {
        "text": "Give the medical team the plan and use the first witness’s times as the official timeline of the episode.",
        "level": 1,
        "why": "The clinician receives part of the history. Knowing which timing is uncertain and who saw each change helps the clinician interpret the episode."
      },
      {
        "text": "Ask the medical team to wait until staff agree on what caused the episode before they begin care.",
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
        "text": "Have the team find the current allergy plan and rehearse who gives the medication and who calls 911.",
        "level": 2,
        "why": "The immediate emergency was handled. A demonstration shows whether the next shift can locate the plan and act on its assigned roles."
      },
      {
        "text": "Show incoming staff where the plan is kept and record who attended the briefing.",
        "level": 1,
        "why": "Showing staff where to find the plan improves access. A rehearsal should verify they can retrieve it during a real transition."
      },
      {
        "text": "Have staff write a new plan from memory and use it in place of the clinician’s instructions.",
        "level": 0,
        "why": "An improvised replacement can conflict with the child's authorized clinical instructions."
      }
    ]
  },
  "C4Q04": {
    "correctLead": "You’ve held the dose because the instructions conflict. The parent insists the text message should be enough.",
    "repairLead": "The parent asks what paperwork you need. You still can’t verify the dose or the caregiver’s authority to give it.",
    "prompt": "How do you handle the dose and update the family?",
    "options": [
      {
        "text": "Hold the dose and tell the parent which instructions and permissions you need to verify, seeking help for urgent symptoms.",
        "level": 2,
        "why": "The order and authorization tell you what can be given and by whom. Seek help promptly if the child’s symptoms become urgent."
      },
      {
        "text": "Hold the dose while you check the written instructions and wait for the parent to call back for an update.",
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
            "text": "Explain why the text and label need to agree and keep the dose on hold until you verify the instructions and authorization.",
            "why": "The dose was already withheld. Identifying the missing authorization helps the family and prescriber resolve it. Urgent symptoms still need prompt medical attention."
          }
        }
      }
    }
  },
  "C4Q05": {
    "correctLead": "You correct the handoff language, but the clinician asks for an exact symptom timeline.",
    "repairLead": "The clinician asks how the child usually communicates and what staff noticed today.",
    "prompt": "What details will help the clinician understand what changed?",
    "options": [
      {
        "text": "Describe what the child usually does, when staff first noticed a change and how they responded.",
        "level": 2,
        "why": "The clinician can distinguish baseline from change and trace reported symptoms to the people who observed them."
      },
      {
        "text": "List the symptoms and what staff did in response, leaving the child’s usual behavior and timing for later.",
        "level": 1,
        "why": "Symptoms and actions help. Without baseline or timing uncertainty, the clinician may misunderstand how quickly the change developed."
      },
      {
        "text": "Fill in the gaps in the timeline with precise times based on how long the routine usually takes.",
        "level": 0,
        "why": "Invented times create false precision in a clinical handoff."
      }
    ],
    "paths": {
      "preferred": {
        "options": {
          "0": {
            "text": "Walk the clinician through the recorded times and point out which times staff could only estimate.",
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
        "text": "Watch the substitute check the latch, take their assigned position and count the children during the handoff.",
        "level": 2,
        "why": "You can see whether the substitute knows where to stand and can keep track of the group as staff change over."
      },
      {
        "text": "Check the latch together and ask the substitute to confirm they understand the plan before the next transition.",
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
        "text": "Have a qualified adult stay with the child while you follow the late-pickup plan and verify who can take them home.",
        "level": 2,
        "why": "Named coverage, escalation and a verified receiving adult protect the child throughout the delay."
      },
      {
        "text": "Have a qualified adult stay with the child and keep trying the same contacts until someone answers.",
        "level": 1,
        "why": "The child has someone with them. Decide who will take the next step in the closing plan if nobody answers."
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
            "text": "Review the signed pickup record with the parent and ask which contacts they’d like to list for next time.",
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
        "text": "Check who is on site and ask the family to wait until a qualified opener can take the child.",
        "level": 2,
        "why": "An actual opening check lets the director adjust admissions or obtain qualified relief before another gap develops."
      },
      {
        "text": "Check the signed attendance agreements and call the scheduled opener to confirm when they expect to arrive.",
        "level": 1,
        "why": "An arrival estimate helps you plan, but you still need to decide who can take responsibility for the child now."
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
        "text": "Agree on each adult’s role and watch how the child participates with the sensory supports in place.",
        "level": 2,
        "why": "The team can use observations of the child's participation to choose supports and make them consistent across staff."
      },
      {
        "text": "Ask the aide to use the supports independently while the rest of the team follows its usual routine.",
        "level": 1,
        "why": "The aide can help today. Without a shared approach, the child’s access depends on which adult is present."
      },
      {
        "text": "Keep the child out of group transitions until they can manage the noise on their own.",
        "level": 0,
        "why": "Exclusion removes the opportunity to learn whether an adjustment would allow successful participation."
      }
    ],
    "paths": {
      "repair": {
        "options": {
          "0": {
            "text": "Try the sensory support at the next transition and ask the aide to record how the child participates.",
            "why": "The team can use the aide’s observations to decide whether the change helps this child."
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
        "text": "Agree with the family and school on who brings the injector and plan and who checks both at each handoff.",
        "level": 2,
        "why": "The family and authorized staff can trace the child’s medication and plan across settings. A named receiver can flag a missing item immediately."
      },
      {
        "text": "Let the school decide whether to use the medical plan and notify the family that the center cannot get involved.",
        "level": 1,
        "why": "The school has a role, but ending the center's involvement leaves an unresolved gap between the two settings."
      },
      {
        "text": "Write a new medical plan for both programs to use while you wait for the clinician’s approval.",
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
        "text": "Confirm who will supervise the child, how they’ll travel and how they’ll use their AAC device throughout the trip.",
        "level": 2,
        "why": "The director verifies transport, communication support and actual supervision before committing to an inclusive trip."
      },
      {
        "text": "Delay the trip while you arrange qualified supervision and leave transport and AAC access for the next meeting.",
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
            "text": "Walk the route with the assigned adult to check supervision and AAC access at the difficult transition.",
            "why": "An adult and communication support were already named. Checking the actual route tests whether both will be available where the concern arose."
          }
        }
      }
    }
  },
  "C5Q05": {
    "correctLead": "You assigned a reviewer and checked one handoff. On another shift, an inspector finds that the same step was missed again.",
    "repairLead": "Another inspection finds the same handoff omission. The inspector asks how management checked practice after the last finding.",
    "prompt": "How will you show the inspector whether staff are following the handoff procedure?",
    "options": [
      {
        "text": "Record what you see during a handoff and check the same step on another shift after coaching staff.",
        "level": 2,
        "why": "Observation after coaching tests whether the missing handoff step happens on the job."
      },
      {
        "text": "Have each shift sign a copy of the revised procedure and use those signatures to close the finding.",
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
            "text": "Show the inspector your first observation, coach this shift on the missed step and return to watch the next handoff.",
            "why": "One successful observation did not establish that the correction reached the other shift. The next observation shows whether the coached step is occurring."
          }
        }
      }
    }
  },
  "C5Q06": {
    "correctLead": "The directors can now perform the step they practiced without a prompt. You want to know how they’ll respond in a different situation.",
    "repairLead": "The quiz results look strong, but several learners hesitate during the unfamiliar role play.",
    "prompt": "How will you check whether the directors can use the reporting procedure on the job?",
    "options": [
      {
        "text": "Give the directors a new reporting case and later watch them make a similar decision during supervised practice.",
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
    "correctLead": "You returned the child’s communication device. As the group heads outside, the substitute puts it on a high shelf to get everyone out the door faster.",
    "repairLead": "Staff say the device should be available, but you see the child reach for it as the group moves outside. It's still on a shelf in the classroom.",
    "prompt": "What would you do before the next transition?",
    "options": [
      {
        "text": "Return the device now and watch how the substitute keeps it within the child’s reach as the group moves outside.",
        "level": 2,
        "why": "The child needs a way to communicate during the move. Watching the substitute lets you catch problems while you can still help."
      },
      {
        "text": "Give the device back and coach today’s substitute privately, leaving the usual briefing for future substitutes unchanged.",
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
        "text": "Compare the report with witness accounts and coach the teacher as you review how they describe similar incidents.",
        "level": 2,
        "why": "Look for differences in the words staff use and which actions they report when two children do similar things."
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
    "correctLead": "The notes now describe what both children did. At the next transition, the child previously called “manipulative” gets more warnings for the same behavior.",
    "repairLead": "A second observer reports that the two children receive different numbers of warnings during similar transitions.",
    "prompt": "How do you address the pattern of warnings at the next transition?",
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
            "text": "Review the notes with the teacher and rehearse how to respond when either child does the same thing.",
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
    "correctLead": "The family agrees to a new pickup plan. A week later, another shift change leaves them asking for an exception to the pickup schedule.",
    "repairLead": "The family disputes a late fee and says nobody tried their alternate contact. The director has yet to check the call record.",
    "prompt": "How do you enforce the rule fairly?",
    "options": [
      {
        "text": "Check the call log against the family’s pickup plan and see how you handled similar requests for a fee waiver.",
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
            "text": "Review the plan with the family and apply the criteria you’ve used for similar schedule changes.",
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
        "text": "Call in the family’s preferred language and agree on a meeting time together.",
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
        "text": "Assign a qualified adult to the doorway now and rehearse the child’s revised plan before the next transition.",
        "level": 2,
        "why": "The director addresses the immediate staffing hazard and checks that the child's individual supports can be delivered safely."
      },
      {
        "text": "Restore supervision now and record the near miss for a review of the child’s plan at the regular staffing meeting.",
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
            "text": "Have a qualified adult cover the doorway while you review the child’s plan and rehearse the next transition.",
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
        "text": "Compare the original notes for incidents of similar severity and check how each classroom applied the reporting criteria.",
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
            "text": "Ask the teacher what they saw and compare their account with records of similar incidents.",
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
        "text": "Protect the child and call child protective services or police now with the teacher’s firsthand account.",
        "level": 2,
        "why": "The firsthand account and fresh mark give specific grounds for an immediate report. Document the source and complete the required written follow-up."
      },
      {
        "text": "Wait until the director proves abuse occurred before allowing any report.",
        "level": 0,
        "why": "Requiring proof before a report can obstruct the response to reasonable suspicion."
      },
      {
        "text": "Protect the child and report the strike now, then get the teacher’s account at the end of the shift.",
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
        "text": "Observe the next transition and compare each child’s risks and supports as you review the decision to exclude one child.",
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
            "text": "Watch how staff support each child during the next transition and reconsider whether the exclusion is justified.",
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
