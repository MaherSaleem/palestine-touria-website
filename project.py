"""Build, test and preview the Arabic driving course from any checkout."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
SMOKE = ['journey_test.py', 'sequence_test.py', 'learning_test.py']
FULL = sorted(p.name for p in ROOT.glob('*test.py') if p.name != 'progress_update_test.py')


def run(*args, **kwargs):
    return subprocess.run([sys.executable, *args], cwd=ROOT, check=True, **kwargs)


def build():
    for script in ('build.py', 'print.py', 'site.py'):
        run(script)
    print('Built dist/index.html and dist/Theory.pdf', flush=True)


def test(full, jobs):
    build()
    scripts = FULL.copy() if full else SMOKE.copy()
    env = dict(os.environ, COURSE_HTML=str(DIST / 'index.html'))
    # Only the dedicated v26 upgrade fixture predates the lesson reordering.
    if full and env.get('V26_HTML'):
        scripts.append('progress_update_test.py')
    logs = ROOT / '.qa'
    logs.mkdir(exist_ok=True)

    def check(script):
        log = logs / (Path(script).stem + '.log')
        opts = dict(env, QA_ARTIFACTS=str(logs / Path(script).stem))
        if script == 'progress_update_test.py':
            opts['PRIOR_HTML'] = env['V26_HTML']
        try:
            with log.open('w') as stream:
                run(script, stdout=stream, stderr=subprocess.STDOUT, env=opts)
        except subprocess.CalledProcessError:
            print(f'FAIL {script}\n{log.read_text()[-1600:]}', flush=True)
            return False
        print('PASS', script, flush=True)
        return True

    with ThreadPoolExecutor(max_workers=jobs) as pool:
        results = list(pool.map(check, scripts))
    print(f'{sum(results)}/{len(results)} passed. Logs in .qa/')
    if not all(results):
        raise SystemExit(1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['build', 'test', 'serve'])
    parser.add_argument('--full', action='store_true', help='run every standard browser test')
    parser.add_argument('--jobs', type=int, default=1, choices=range(1,5))
    parser.add_argument('--port', type=int, default=8080)
    args = parser.parse_args()
    if args.command == 'test':
        test(args.full, args.jobs)
    elif args.command == 'build':
        build()
    else:
        if not all((DIST / name).is_file() for name in ['index.html','Theory.pdf']):
            parser.error('Build first with python project.py build')
        try:
            run('-m', 'http.server', str(args.port), '--bind', '127.0.0.1', '--directory', 'dist')
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
