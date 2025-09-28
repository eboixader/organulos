class MemoryGame {
    constructor() {
        this.organelles = [
            {
                id: 1,
                name: 'Núcleo',
                description: 'Centro de control celular, contiene el ADN',
                image: 'nucleus.png'
            },
            {
                id: 2,
                name: 'Mitocondria',
                description: 'Produce energía (ATP) para la célula',
                image: 'mitochondria.png'
            },
            {
                id: 3,
                name: 'Retículo Endoplásmico Rugoso',
                description: 'Síntesis y transporte de proteínas',
                image: 'rough_er.png'
            },
            {
                id: 4,
                name: 'Retículo Endoplásmico Liso',
                description: 'Síntesis de lípidos y detoxificación',
                image: 'smooth_er.png'
            },
            {
                id: 5,
                name: 'Aparato de Golgi',
                description: 'Procesa, modifica y empaqueta proteínas',
                image: 'golgi.png'
            },
            {
                id: 6,
                name: 'Ribosomas',
                description: 'Síntesis de proteínas',
                image: 'ribosomes.png'
            },
            {
                id: 7,
                name: 'Lisosomas',
                description: 'Digestión celular y reciclaje',
                image: 'lysosomes.png'
            },
            {
                id: 8,
                name: 'Cloroplastos',
                description: 'Fotosíntesis en células vegetales',
                image: 'chloroplasts.png'
            },
            {
                id: 9,
                name: 'Vacuola',
                description: 'Almacenamiento y soporte estructural',
                image: 'vacuole.png'
            },
            {
                id: 10,
                name: 'Citoesqueleto',
                description: 'Estructura y soporte celular',
                image: 'cytoskeleton.png'
            }
        ];

        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.playerName = '';

        this.gameBoard = document.getElementById('game-board');
        this.pairsFoundElement = document.getElementById('pairs-found');
        this.movesElement = document.getElementById('moves');
        this.timerElement = document.getElementById('timer');
        this.victoryModal = document.getElementById('victory-modal');
        this.nameModal = document.getElementById('name-modal');
        this.restartBtn = document.getElementById('restart-btn');
        this.playAgainBtn = document.getElementById('play-again-btn');
        this.startGameBtn = document.getElementById('start-game-btn');
        this.playerNameInput = document.getElementById('player-name');

        this.showNameModal();
        this.initializeGame();
        this.setupEventListeners();
    }

    showNameModal() {
        this.nameModal.classList.remove('hidden');
    }

    startGame() {
        const name = this.playerNameInput.value.trim();
        if (name.length === 0) {
            this.playerNameInput.focus();
            return;
        }
        
        this.playerName = name;
        this.nameModal.classList.add('hidden');
        this.initializeGame();
    }

    initializeGame() {
        this.createCards();
        this.shuffleCards();
        this.renderCards();
        this.resetStats();
    }

    createCards() {
        this.cards = [];
        
        // Crear cartas de orgánulos
        this.organelles.forEach(organelle => {
            this.cards.push({
                id: organelle.id,
                type: 'organelle',
                name: organelle.name,
                description: organelle.description,
                image: organelle.image,
                isFlipped: false,
                isMatched: false
            });
        });

        // Crear cartas de funciones
        this.organelles.forEach(organelle => {
            this.cards.push({
                id: organelle.id,
                type: 'function',
                name: organelle.name,
                description: organelle.description,
                image: null,
                isFlipped: false,
                isMatched: false
            });
        });
    }

    shuffleCards() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    renderCards() {
        this.gameBoard.innerHTML = '';
        
        this.cards.forEach((card, index) => {
            const cardElement = this.createCardElement(card, index);
            this.gameBoard.appendChild(cardElement);
        });
    }

    createCardElement(card, index) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        cardDiv.dataset.index = index;

        const cardInner = document.createElement('div');
        cardInner.className = 'card-inner';

        const cardFront = document.createElement('div');
        cardFront.className = 'card-front';
        cardFront.innerHTML = '<div class="card-title">?</div>';

        const cardBack = document.createElement('div');
        cardBack.className = `card-back ${card.type}`;

        const cardContent = document.createElement('div');
        cardContent.className = 'card-content';

        if (card.type === 'organelle') {
            cardContent.innerHTML = `
                <img src="${card.image}" alt="${card.name}" class="organelle-image">
                <div class="card-title">${card.name}</div>
            `;
        } else {
            cardContent.innerHTML = `
                <div class="card-title">Función</div>
                <div class="card-description">${card.description}</div>
            `;
        }

        cardBack.appendChild(cardContent);
        cardInner.appendChild(cardFront);
        cardInner.appendChild(cardBack);
        cardDiv.appendChild(cardInner);

        cardDiv.addEventListener('click', () => this.handleCardClick(index));

        return cardDiv;
    }

    handleCardClick(index) {
        const card = this.cards[index];
        const cardElement = document.querySelector(`[data-index="${index}"]`);

        if (card.isFlipped || card.isMatched || this.flippedCards.length >= 2) {
            return;
        }

        if (!this.startTime) {
            this.startTimer();
        }

        this.flipCard(index);
        this.flippedCards.push(index);

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.movesElement.textContent = this.moves;
            setTimeout(() => this.checkMatch(), 1000);
        }
    }

    flipCard(index) {
        const card = this.cards[index];
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        
        card.isFlipped = true;
        cardElement.classList.add('flipped');
    }

    checkMatch() {
        const [firstIndex, secondIndex] = this.flippedCards;
        const firstCard = this.cards[firstIndex];
        const secondCard = this.cards[secondIndex];

        if (firstCard.id === secondCard.id && firstCard.type !== secondCard.type) {
            // Match encontrado
            this.markAsMatched(firstIndex, secondIndex);
            this.matchedPairs++;
            this.pairsFoundElement.textContent = this.matchedPairs;

            if (this.matchedPairs === this.organelles.length) {
                setTimeout(() => this.showVictory(), 500);
            }
        } else {
            // No hay match, voltear cartas de vuelta
            this.flipCardBack(firstIndex);
            this.flipCardBack(secondIndex);
        }

        this.flippedCards = [];
    }

    markAsMatched(index1, index2) {
        const card1 = this.cards[index1];
        const card2 = this.cards[index2];
        const element1 = document.querySelector(`[data-index="${index1}"]`);
        const element2 = document.querySelector(`[data-index="${index2}"]`);

        card1.isMatched = true;
        card2.isMatched = true;
        element1.classList.add('matched');
        element2.classList.add('matched');
    }

    flipCardBack(index) {
        const card = this.cards[index];
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        
        card.isFlipped = false;
        cardElement.classList.remove('flipped');
    }

    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const seconds = (elapsed % 60).toString().padStart(2, '0');
            this.timerElement.textContent = `${minutes}:${seconds}`;
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    resetStats() {
        this.matchedPairs = 0;
        this.moves = 0;
        this.flippedCards = [];
        this.startTime = null;
        
        this.pairsFoundElement.textContent = '0';
        this.movesElement.textContent = '0';
        this.timerElement.textContent = '00:00';
        
        this.stopTimer();
    }

    showVictory() {
        this.stopTimer();
        
        const finalTime = this.timerElement.textContent;
        document.getElementById('final-moves').textContent = this.moves;
        document.getElementById('final-time').textContent = finalTime;
        document.getElementById('player-name-display').textContent = this.playerName;
        
        this.generateQRCode(finalTime);
        this.victoryModal.classList.remove('hidden');
    }

    generateQRCode(finalTime) {
        const resultText = `Nombre: ${this.playerName}\nTiempo: ${finalTime}\nMovimientos: ${this.moves}`;
        const canvas = document.getElementById('qr-code');
        
        QRCode.toCanvas(canvas, resultText, {
            width: 200,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        }, function (error) {
            if (error) console.error(error);
        });
    }

    restartGame() {
        this.victoryModal.classList.add('hidden');
        this.showNameModal();
    }

    setupEventListeners() {
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.startGameBtn.addEventListener('click', () => this.startGame());
        
        this.playerNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.startGame();
            }
        });
        
        this.playerNameInput.addEventListener('input', () => {
            const name = this.playerNameInput.value.trim();
            this.startGameBtn.disabled = name.length === 0;
        });
    }
}

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});