// ----- app.js : Nigeria Voting App with Voter ID Processing -----

(function() {
  'use strict';

  // ---- PARTY DATA with candidates and images ----
  const partiesData = [{
    id: 'apc',
    name: 'All Progressives Congress',
    acronym: 'APC',
    candidate: 'Bola Tinubu',
    image: 'https://i.pravatar.cc/150?img=1'
  }, {
    id: 'pdp',
    name: 'Peoples Democratic Party',
    acronym: 'PDP',
    candidate: 'Atiku Abubakar',
    image: 'https://i.pravatar.cc/150?img=2'
  }, {
    id: 'lp',
    name: 'Labour Party',
    acronym: 'LP',
    candidate: 'Peter Obi',
    image: 'https://i.pravatar.cc/150?img=3'
  }, {
    id: 'nnpp',
    name: 'New Nigeria Peoples Party',
    acronym: 'NNPP',
    candidate: 'Rabiu Kwankwaso',
    image: 'https://i.pravatar.cc/150?img=4'
  }, {
    id: 'apga',
    name: 'All Progressives Grand Alliance',
    acronym: 'APGA',
    candidate: 'Charles Soludo',
    image: 'https://i.pravatar.cc/150?img=5'
  }, {
    id: 'sdp',
    name: 'Social Democratic Party',
    acronym: 'SDP',
    candidate: 'Adewole Adebayo',
    image: 'https://i.pravatar.cc/150?img=6'
  }, {
    id: 'zLP',
    name: 'Zenith Labour Party',
    acronym: 'ZLP',
    candidate: 'Dan Nwanyanwu',
    image: 'https://i.pravatar.cc/150?img=7'
  }, {
    id: 'ypp',
    name: 'Young Progressives Party',
    acronym: 'YPP',
    candidate: 'Kingsley Moghalu',
    image: 'https://i.pravatar.cc/150?img=8'
  }];

  // ---- STATE ----
  let votes = {};
  partiesData.forEach(p => { votes[p.id] = 0; });

  let isActivated = false;
  let activatedNIN = '';
  let totalVotesCast = 0; // track total votes cast across all voters
  let pendingVoteId = null; // store party id before confirmation

  // Set of voter IDs that have already voted (to prevent double voting)
  let votedVoters = new Set();

  // ---- DOM REFS ----
  const partyGrid = document.getElementById('partyGrid');
  const totalVotesDisplay = document.getElementById('totalVotesDisplay');
  const totalVotesCastDisplay = document.getElementById('totalVotesCastDisplay');
  const activeVoterDisplay = document.getElementById('activeVoterDisplay');
  const ninInput = document.getElementById('ninInput');
  const activateBtn = document.getElementById('activateBtn');
  const statusBadge = document.getElementById('statusBadge');
  const resetBtn = document.getElementById('resetBtn');

  // Modal elements
  const modalOverlay = document.getElementById('confirmModal');
  const modalImg = document.getElementById('modalCandidateImg');
  const modalName = document.getElementById('modalCandidateName');
  const modalParty = document.getElementById('modalPartyName');
  const modalConfirmBtn = document.getElementById('modalConfirmBtn');
  const modalCancelBtn = document.getElementById('modalCancelBtn');

  // ---- HELPERS ----
  function getTotalVotes() {
    return Object.values(votes).reduce((sum, v) => sum + v, 0);
  }

  function updateTotalDisplay() {
    totalVotesDisplay.textContent = getTotalVotes();
    totalVotesCastDisplay.textContent = totalVotesCast;
  }

  function setVotingEnabled(enabled) {
    document.querySelectorAll('.vote-btn').forEach(btn => {
      btn.disabled = !enabled;
    });
    document.querySelectorAll('.party-item').forEach(item => {
      item.classList.toggle('disabled-party', !enabled);
    });
  }

  function updateStatusBadge(active, nin = '') {
    if (active) {
      statusBadge.innerHTML = `<i class="fas fa-check-circle"></i> Active`;
      statusBadge.className = 'status-badge active';
      ninInput.disabled = true;
      activateBtn.disabled = true;
      activateBtn.innerHTML = '<i class="fas fa-check"></i> Active';
      activeVoterDisplay.textContent = nin;
    } else {
      statusBadge.innerHTML = `<i class="fas fa-lock"></i> Inactive`;
      statusBadge.className = 'status-badge';
      ninInput.disabled = false;
      activateBtn.disabled = false;
      activateBtn.innerHTML = '<i class="fas fa-unlock"></i> Activate';
      activeVoterDisplay.textContent = 'None';
    }
    setVotingEnabled(active);
  }

  // Check if a voter ID has already voted
  function hasVoterVoted(nin) {
    return votedVoters.has(nin);
  }

  // ---- MODAL FUNCTIONS ----
  function showConfirmModal(partyId) {
    const party = partiesData.find(p => p.id === partyId);
    if (!party) return;

    pendingVoteId = partyId;
    modalImg.src = party.image;
    modalImg.alt = party.candidate;
    modalName.textContent = party.candidate;
    modalParty.textContent = `${party.name} · ${party.acronym}`;
    modalOverlay.classList.add('active');
  }

  function hideConfirmModal() {
    modalOverlay.classList.remove('active');
    pendingVoteId = null;
  }

  function executeVote(partyId) {
    if (!isActivated) return;

    // Check if this voter has already voted
    if (hasVoterVoted(activatedNIN)) {
      alert(`Voter ${activatedNIN} has already cast a vote. Each voter can only vote once.`);
      hideConfirmModal();
      return;
    }

    // Cast the vote
    votes[partyId] = (votes[partyId] || 0) + 1;
    totalVotesCast += 1;

    // Record that this voter has voted
    votedVoters.add(activatedNIN);

    // Update UI
    const countElem = document.getElementById(`voteCount-${partyId}`);
    if (countElem) countElem.textContent = votes[partyId];
    updateTotalDisplay();
    hideConfirmModal();

    // visual feedback on the vote button
    const btn = document.querySelector(`.vote-btn[data-party-id="${partyId}"]`);
    if (btn) {
      btn.style.transform = 'scale(0.9)';
      setTimeout(() => { btn.style.transform = ''; }, 150);
    }

    // Auto-deactivate after voting (simulate voting session end)
    // Comment out if you want to keep voter active for multiple votes
    // isActivated = false;
    // updateStatusBadge(false);
    // setVotingEnabled(false);
  }

  // ---- RENDER PARTIES ----
  function renderParties() {
    partyGrid.innerHTML = '';

    partiesData.forEach(party => {
      const pid = party.id;
      const currentVotes = votes[pid] || 0;

      const itemDiv = document.createElement('div');
      itemDiv.className = 'party-item';
      if (!isActivated) itemDiv.classList.add('disabled-party');

      // Info side with image
      const infoDiv = document.createElement('div');
      infoDiv.className = 'party-info';

      const img = document.createElement('img');
      img.className = 'candidate-img';
      img.src = party.image;
      img.alt = party.candidate;
      img.loading = 'lazy';

      const detailsDiv = document.createElement('div');
      detailsDiv.className = 'party-details';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'party-name';
      nameSpan.textContent = party.name;

      const candSpan = document.createElement('span');
      candSpan.className = 'candidate-name';
      candSpan.innerHTML = `<i class="fas fa-user"></i> ${party.candidate}`;

      const acroSpan = document.createElement('span');
      acroSpan.className = 'party-acronym';
      acroSpan.textContent = party.acronym;

      detailsDiv.appendChild(nameSpan);
      detailsDiv.appendChild(candSpan);
      detailsDiv.appendChild(acroSpan);

      infoDiv.appendChild(img);
      infoDiv.appendChild(detailsDiv);

      // Vote area
      const voteArea = document.createElement('div');
      voteArea.className = 'vote-area';

      const countSpan = document.createElement('span');
      countSpan.className = 'vote-count';
      countSpan.id = `voteCount-${pid}`;
      countSpan.textContent = currentVotes;

      const voteBtn = document.createElement('button');
      voteBtn.className = 'vote-btn';
      voteBtn.setAttribute('data-party-id', pid);
      voteBtn.innerHTML = '<i class="fas fa-check"></i> Vote';
      voteBtn.disabled = !isActivated;

      voteBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (!isActivated) return;

        // Check if voter already voted
        if (hasVoterVoted(activatedNIN)) {
          alert(`Voter ${activatedNIN} has already voted. Each voter can only vote once.`);
          return;
        }

        const id = this.getAttribute('data-party-id');
        showConfirmModal(id);
      });

      voteArea.appendChild(countSpan);
      voteArea.appendChild(voteBtn);

      itemDiv.appendChild(infoDiv);
      itemDiv.appendChild(voteArea);
      partyGrid.appendChild(itemDiv);
    });

    updateTotalDisplay();
  }

  // ---- NIN ACTIVATION ----
  function handleActivation() {
    const raw = ninInput.value.trim();
    const clean = raw.replace(/\D/g, '');

    if (clean.length !== 11) {
      alert('Please enter a valid 11-digit NIN (numbers only).');
      ninInput.focus();
      return;
    }

    // Check if this voter ID has already voted
    if (hasVoterVoted(clean)) {
      alert(`Voter ID ${clean} has already cast a vote. Each voter can only vote once.`);
      ninInput.value = '';
      ninInput.focus();
      return;
    }

    isActivated = true;
    activatedNIN = clean;
    updateStatusBadge(true, clean);
    setVotingEnabled(true);

    document.querySelectorAll('.party-item').forEach(el => {
      el.classList.remove('disabled-party');
    });

    activateBtn.style.transform = 'scale(0.95)';
    setTimeout(() => { activateBtn.style.transform = ''; }, 150);
  }

  // ---- DEACTIVATE VOTER (optional) ----
  function deactivateVoter() {
    if (isActivated) {
      isActivated = false;
      updateStatusBadge(false);
      setVotingEnabled(false);
      ninInput.value = '';
    }
  }

  // ---- RESET VOTES (Admin function) ----
  function resetVotes() {
    // Require admin confirmation - using a simple password prompt
    const adminPassword = prompt('Enter admin password to reset all votes:');
    if (adminPassword !== 'admin123') {
      alert('Invalid admin password. Reset cancelled.');
      return;
    }

    if (getTotalVotes() === 0 && totalVotesCast === 0) {
      alert('No votes to reset.');
      return;
    }

    if (confirm('⚠️ WARNING: This will reset ALL votes and voter records. This cannot be undone. Continue?')) {
      // Reset votes
      partiesData.forEach(p => { votes[p.id] = 0; });
      partiesData.forEach(p => {
        const el = document.getElementById(`voteCount-${p.id}`);
        if (el) el.textContent = '0';
      });

      // Reset voter records
      votedVoters.clear();
      totalVotesCast = 0;

      updateTotalDisplay();

      // Deactivate current voter
      deactivateVoter();

      resetBtn.style.transform = 'scale(0.95)';
      setTimeout(() => { resetBtn.style.transform = ''; }, 150);

      alert('All votes and voter records have been reset.');
    }
  }

  // ---- EVENT BINDING ----
  activateBtn.addEventListener('click', handleActivation);

  ninInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleActivation();
    }
  });

  resetBtn.addEventListener('click', resetVotes);

  // Modal events
  modalConfirmBtn.addEventListener('click', function() {
    if (pendingVoteId) {
      executeVote(pendingVoteId);
    }
  });

  modalCancelBtn.addEventListener('click', hideConfirmModal);

  // Close modal on overlay click (but not on inner box)
  modalOverlay.addEventListener('click', function(e) {
    if (e.target === modalOverlay) {
      hideConfirmModal();
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', function(e)