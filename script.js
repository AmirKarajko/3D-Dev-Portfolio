window.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('renderCanvas');
    const engine = new BABYLON.Engine(canvas, true);

    // Babylon.js scene
    const createScene = function() {
        const scene = new BABYLON.Scene(engine);

        scene.clearColor = new BABYLON.Color3(0.05, 0, 0);

        const glow = new BABYLON.GlowLayer("glow", scene);
        glow.intensity = 0.6;

        function randomColor() {
            return new BABYLON.Color3(0.8 + Math.random()*0.2, Math.random()*0.2, Math.random()*0.2);
        }

        const camera = new BABYLON.ArcRotateCamera("camera", 
            Math.PI / 4, Math.PI / 4, 15, BABYLON.Vector3.Zero(), scene);
        camera.attachControl(canvas, true);

        const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(1,1,0), scene);

        let modelRoot = null;

        BABYLON.SceneLoader.Append("models/", "ed-209.glb", scene, function(scene) {
            modelRoot = new BABYLON.TransformNode("modelRoot", scene);
            for (let mesh of scene.meshes) {
                if (mesh !== scene.meshes[0]) { 
                    mesh.parent = modelRoot;
                }
            }
            modelRoot.scaling = new BABYLON.Vector3(2, 2, 2);
            modelRoot.position = new BABYLON.Vector3(0, 0, 0);
        });

        scene.registerBeforeRender(() => {
            if (modelRoot) {
                modelRoot.rotation.y += 0.01;
                modelRoot.rotation.x += 0.005;
            }
        });

        function randomColor() {
            return new BABYLON.Color3(Math.random(), Math.random(), Math.random());
        }

        const cubeCount = 50;
        const fallingCubes = [];

        for (let i = 0; i < cubeCount; i++) {
            const box = BABYLON.MeshBuilder.CreateBox("fallingBox" + i, {size: 0.5}, scene);
            box.position = new BABYLON.Vector3(
                Math.random() * 20 - 10,
                Math.random() * 20 + 10,
                Math.random() * 20 - 10
            );
            const mat = new BABYLON.StandardMaterial("mat" + i, scene);
            mat.diffuseColor = randomColor();
            box.material = mat;

            box.rotationSpeed = new BABYLON.Vector3(Math.random(), Math.random(), Math.random());

            fallingCubes.push(box);
        }

        scene.onBeforeRenderObservable.add(() => {
            for (let box of fallingCubes) {
                box.position.y -= 0.1;
                box.rotation.x += box.rotationSpeed.x * 0.01;
                box.rotation.y += box.rotationSpeed.y * 0.01;
                box.rotation.z += box.rotationSpeed.z * 0.01;

                if (box.position.y < -10) {
                    box.position.y = Math.random() * 20 + 10;
                    box.position.x = Math.random() * 20 - 10;
                    box.position.z = Math.random() * 20 - 10;
                    box.material.diffuseColor = randomColor();
                }
            }
        });

        return scene;
    }

    const scene = createScene();
    engine.runRenderLoop(() => scene.render());

    // Icons
    const icons = document.querySelectorAll('.icon-circle .icon');
    let angle = 0;
    let running = true;

    icons.forEach(icon => {
        icon.addEventListener('mouseenter', () => running = false);
        icon.addEventListener('mouseleave', () => running = true);
    });

    function animateIcons() {
        if (running) angle += 0.01;
        const step = (2 * Math.PI) / icons.length;

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        let radius = Math.min(centerX, centerY) - 50;
        if (radius < 100) radius = 100;

        icons.forEach((icon, i) => {
            const x = centerX + radius * Math.cos(angle + i * step) - icon.offsetWidth/2;
            const y = centerY + radius * Math.sin(angle + i * step) - icon.offsetHeight/2;
            const floatY = 20 * Math.sin(angle*3 + i);

            icon.style.left = x + 'px';
            icon.style.top = (y + floatY) + 'px';
        });

        requestAnimationFrame(animateIcons);
    }

    animateIcons();

    window.addEventListener('resize', () => engine.resize());

    // Modal
    const skillsModal = document.getElementById('skillsModal');
    const skillsIcon = document.getElementById('skillsIcon');
    const closeBtn = skillsModal.querySelector('.close');

    skillsIcon.addEventListener('click', () => {
        skillsModal.style.display = 'block';

        const ctx = document.getElementById('skillsChart').getContext('2d');

        if(window.skillsChartInstance) window.skillsChartInstance.destroy();

        window.skillsChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['HTML', 'CSS', 'JavaScript', 'Git'],
                datasets: [{
                    label: 'Skill Level (%)',
                    data: [100, 80, 70, 60],
                    backgroundColor: [
                        '#E34F26', '#1572B6', '#F7DF1E', '#F05032'
                    ],
                    borderRadius: 5,
                    barThickness: 15
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { beginAtZero: true, max: 100, ticks: { stepSize: 20 } },
                    y: { ticks: { font: { size: 12 } } }
                },
                plugins: { legend: { display: false }, tooltip: { enabled: true } }
            }
        });
    });

    const aboutModal = document.getElementById('aboutModal');
    const aboutIcon = document.querySelector('.icon[href="#about"]');
    const closeAbout = aboutModal.querySelector('.close');

    aboutIcon.addEventListener('click', () => { aboutModal.style.display = 'block'; });
    closeAbout.addEventListener('click', () => { aboutModal.style.display = 'none'; });
    window.addEventListener('click', (e) => { if(e.target == aboutModal) aboutModal.style.display = 'none'; });
    closeBtn.addEventListener('click', () => skillsModal.style.display = 'none');
    window.addEventListener('click', (e) => { if(e.target == skillsModal) skillsModal.style.display = 'none'; });
});
