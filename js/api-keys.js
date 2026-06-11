document.addEventListener('DOMContentLoaded', () => {
  const defaultKeys = [
    { name: 'Production App', key: 'cx_live_738df8831efaa94f', created: '2026-05-16', lastUsed: '2 min ago', status: 'Active' },
    { name: 'Website Integration', key: 'cx_live_9438adfe83182abc', created: '2026-05-15', lastUsed: '1 day ago', status: 'Active' },
    { name: 'Mobile App', key: 'cx_live_1234abcd5678efgh', created: '2026-05-10', lastUsed: '3 days ago', status: 'Inactive' },
    { name: 'Test Environment', key: 'cx_test_8849adfeab1234ff', created: '2026-05-05', lastUsed: 'Never', status: 'Revoked' }
  ];

  const storageKey = 'convertx_api_keys';

  // Seed storage if empty
  if (!localStorage.getItem(storageKey)) {
    localStorage.setItem(storageKey, JSON.stringify(defaultKeys));
  }

  const keysTableBody = document.getElementById('keysTableBody');
  const btnCreateKey = document.getElementById('btnCreateKey');
  const createFormCard = document.getElementById('createKeyFormCard');
  const btnCancelCreate = document.getElementById('btnCancelCreate');
  const btnSubmitCreate = document.getElementById('btnSubmitCreate');
  const keyNameInput = document.getElementById('keyNameInput');

  function renderKeys() {
    if (!keysTableBody) return;

    let keys = [];
    try {
      keys = JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch (e) {
      keys = [];
    }

    keysTableBody.innerHTML = '';

    if (keys.length === 0) {
      keysTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:30px; color:var(--text-muted);">No API keys found. Click Create New Key to get started.</td></tr>`;
      return;
    }

    keys.forEach((k, index) => {
      const tr = document.createElement('tr');

      // Mask key: show prefix and last 5 characters
      const prefix = k.key.substring(0, 8);
      const suffix = k.key.substring(k.key.length - 5);
      const maskedStr = `${prefix} &bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull; ${suffix}`;

      tr.innerHTML = `
        <td><strong>${k.name}</strong></td>
        <td><span class="key-masked">${maskedStr}</span></td>
        <td>${k.created}</td>
        <td>${k.lastUsed}</td>
        <td><span class="status-pill status-${k.status.toLowerCase()}">${k.status}</span></td>
        <td>
          <div class="actions-cell-wrapper">
            <button class="action-btn btn-copy" data-key="${k.key}" title="Copy Key"><i class="ph ph-copy"></i></button>
            <button class="action-btn btn-delete" data-index="${index}" title="Revoke Key"><i class="ph ph-trash"></i></button>
          </div>
        </td>
      `;

      keysTableBody.appendChild(tr);
    });

    // Copy event listeners
    keysTableBody.querySelectorAll('.btn-copy').forEach(btn => {
      btn.addEventListener('click', () => {
        const fullKey = btn.getAttribute('data-key');
        navigator.clipboard.writeText(fullKey).then(() => {
          alert("API Key copied to clipboard:\n" + fullKey);
        });
      });
    });

    // Revoke/Delete event listeners
    keysTableBody.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const indexToRevoke = parseInt(btn.getAttribute('data-index'));
        let keysList = JSON.parse(localStorage.getItem(storageKey)) || [];
        
        if (confirm(`Are you sure you want to revoke key "${keysList[indexToRevoke].name}"? This action cannot be undone.`)) {
          // Instead of hard deleting, we can either set state to Revoked or remove it.
          // Let's remove it to keep table clean.
          keysList.splice(indexToRevoke, 1);
          localStorage.setItem(storageKey, JSON.stringify(keysList));
          renderKeys();
        }
      });
    });
  }

  // Toggle create form view
  if (btnCreateKey) {
    btnCreateKey.addEventListener('click', () => {
      if (createFormCard) {
        createFormCard.style.display = 'block';
        keyNameInput.focus();
      }
    });
  }

  if (btnCancelCreate) {
    btnCancelCreate.addEventListener('click', () => {
      if (createFormCard) {
        createFormCard.style.display = 'none';
        keyNameInput.value = '';
      }
    });
  }

  if (btnSubmitCreate) {
    btnSubmitCreate.addEventListener('click', () => {
      const name = keyNameInput.value.trim();
      if (!name) {
        alert("Please enter a name for the API Key.");
        return;
      }

      // Generate random live secret key
      const randomHex = Array.from({length: 16}, () => Math.floor(Math.random()*16).toString(16)).join('');
      const generatedKey = `cx_live_${randomHex}`;

      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const formattedDate = `${yyyy}-${mm}-${dd}`;

      const newKeyObject = {
        name: name,
        key: generatedKey,
        created: formattedDate,
        lastUsed: 'Never',
        status: 'Active'
      };

      let keysList = JSON.parse(localStorage.getItem(storageKey)) || [];
      keysList.unshift(newKeyObject);
      localStorage.setItem(storageKey, JSON.stringify(keysList));

      // Reset form view
      if (createFormCard) {
        createFormCard.style.display = 'none';
      }
      keyNameInput.value = '';

      renderKeys();
      alert(`API Key Generated Successfully!\nName: ${name}\nKey: ${generatedKey}\n\nMake sure to copy it now as it won't be displayed again.`);
    });
  }

  // Initial render
  renderKeys();
});
