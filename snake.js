
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d", { alpha: false });
    const playAgainBtn = document.getElementById("playAgain");

    let box = 20;
    let snake, direction, food, score, game, paused;
    let highScore = 0;
    let speed = 150; // default speed in ms

    // ---- SOUND EFFECTS (single persistent AudioContext for power/browsers) ----
    let audioCtx = null;
    function ensureAudio() {
      if (!audioCtx) {
        try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
      }
      return audioCtx;
    }
    function playTone(type, freq, durSec, gain=0.08) {
      const a = ensureAudio();
      if (!a) return;
      const osc = a.createOscillator();
      const g = a.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, a.currentTime);
      osc.connect(g);
      g.connect(a.destination);
      osc.start();
      osc.stop(a.currentTime + durSec);
    }
    function playBeep(){ playTone("square", 600, 0.12, 0.05); }
    function playBuzz(){ playTone("sawtooth", 120, 0.35, 0.08); }

    function init() {
      snake = [{x: 9*box, y: 10*box}];
      direction = null;
      food = {
        x: Math.floor(Math.random()*19+1) * box,
        y: Math.floor(Math.random()*19+1) * box
      };
      score = 0;
      paused = false;
      playAgainBtn.style.display = "none";
      if (game) clearInterval(game);
      game = setInterval(draw, speed);
    }

    // Keyboard controls
    document.addEventListener("keydown", function(event) {
      const key = event.key;
      if(key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
      else if(key === "ArrowUp" && direction !== "DOWN") direction = "UP";
      else if(key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
      else if(key === "ArrowDown" && direction !== "UP") direction = "DOWN";
      else if(key.toLowerCase() === "p") paused = !paused;
      else if("12345".includes(key)) {
        speed = 300 - key*50; // 1=250ms … 5=50ms
        clearInterval(game);
        game = setInterval(draw, speed);
      }
    });

    // Mobile D-pad controls (also enable audio on first tap)
    const upBtn = document.getElementById("up");
    const downBtn = document.getElementById("down");
    const leftBtn = document.getElementById("left");
    const rightBtn = document.getElementById("right");
    [upBtn,downBtn,leftBtn,rightBtn,playAgainBtn,canvas].forEach(el => {
      el.addEventListener("pointerdown", ensureAudio, { passive: true });
    });
    upBtn.onclick = () => { if(direction !== "DOWN") direction = "UP"; };
    downBtn.onclick = () => { if(direction !== "UP") direction = "DOWN"; };
    leftBtn.onclick = () => { if(direction !== "RIGHT") direction = "LEFT"; };
    rightBtn.onclick = () => { if(direction !== "LEFT") direction = "RIGHT"; };

    function draw() {
      if (paused) {
        // Draw translucent overlay with PAUSED text
        ctx.fillStyle = "#001900";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#00FF00";
        ctx.font = "24px monospace";
        ctx.fillText("PAUSED", 150, 200);
        ctx.font = "14px monospace";
        ctx.fillText("Press P or tap to resume", 95, 225);
        // Draw HUD so scores remain visible while paused
        ctx.font = "20px monospace";
        ctx.fillText("Score: " + score, 10, 20);
        ctx.fillText("High: " + highScore, 280, 20);
        return;
      }

      ctx.fillStyle = "#001900"; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw snake
      for(let i=0; i<snake.length; i++) {
        ctx.fillStyle = "#00FF00"; 
        ctx.fillRect(snake[i].x, snake[i].y, box, box);
      }

      // Draw food
      ctx.fillStyle = "#00FF00";
      ctx.fillRect(food.x, food.y, box, box);

      let snakeX = snake[0].x;
      let snakeY = snake[0].y;

      if(direction === "LEFT") snakeX -= box;
      if(direction === "UP") snakeY -= box;
      if(direction === "RIGHT") snakeX += box;
      if(direction === "DOWN") snakeY += box;

      // Eat food
      if(snakeX === food.x && snakeY === food.y) {
        score++;
        if(score > highScore) highScore = score;
        playBeep();
        food = {
          x: Math.floor(Math.random()*19+1) * box,
          y: Math.floor(Math.random()*19+1) * box
        };
      } else {
        snake.pop();
      }

      let newHead = {x: snakeX, y: snakeY};

      // Game over
      if(
        snakeX < 0 || snakeY < 0 || snakeX >= canvas.width || snakeY >= canvas.height ||
        snake.some(s => s.x === newHead.x && s.y === newHead.y)
      ) {
        clearInterval(game);
        playBuzz();
        ctx.fillStyle = "#00FF00";
        ctx.font = "24px monospace";
        ctx.fillText("GAME OVER!", 120, 180);
        ctx.fillText("Final Score: " + score, 110, 220);
        ctx.fillText("High Score: " + highScore, 110, 260);
        playAgainBtn.style.display = "block";
        return;
      }

      snake.unshift(newHead);

      // Draw HUD: score + high score
      ctx.fillStyle = "#00FF00";
      ctx.font = "20px monospace";
      ctx.fillText("Score: " + score, 10, 20);
      ctx.fillText("High: " + highScore, 280, 20);
    }

    playAgainBtn.addEventListener("click", init);

    // Start game
    init();
  