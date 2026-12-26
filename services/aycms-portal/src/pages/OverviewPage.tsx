import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, CardFooter, CardHeader, Divider } from '@fluentui/react-components';
import { ArrowRight20Regular, CalendarLtr20Regular, CheckmarkCircle20Regular, Location20Regular, PeopleCommunity20Regular, Sparkle20Regular } from '@fluentui/react-icons';
import { api, type ApiResult } from '../api';
import { StatusView } from '../components/StatusView';

type Overview = {
  name: string; location: string; year: string; status: string; description: string; dates: string; registrationDeadline: string;
  forum: { name: string; location: string; year: string; status: string };
};

export function OverviewPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<ApiResult<Overview> | null>(null);
  const load = useCallback(async () => setResult(await api.getOverview() as ApiResult<Overview>), []);
  useEffect(() => { void load(); }, [load]);
  const go = (to: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(to);
  };

  return (
    <div className="overview-page">
      <section className="hero content-width">
        <div className="hero-copy">
          <Badge appearance="tint" color="informative" icon={<Sparkle20Regular />}>Scholarship applications open</Badge>
          <p className="eyebrow">4th edition · HISA - Public Policy Research Institute</p>
          <h1>Youth voices.<br /><span>Global impact.</span></h1>
          <p className="hero-intro">Join young leaders in Berlin for four days of leadership training, Youth Statements and global networking focused on the 2030 Agenda.</p>
          <div className="hero-buttons">
            <Button as="a" href="/register" onClick={go('/register')} appearance="primary" size="large" icon={<ArrowRight20Regular />} iconPosition="after">Start your registration</Button>
            <a className="text-link" href="#summit-details">Explore the summit <span>↓</span></a>
          </div>
          <div className="hero-proof"><span className="proof-icon"><PeopleCommunity20Regular /></span><span><strong>300 scholarship seats.</strong><br />One global youth community.</span></div>
        </div>
        <div className="hero-art" aria-label="Summit highlights">
          <div className="art-glow" />
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-star star-one">✳</div><div className="art-star star-two">✦</div>
          <div className="art-card art-top"><span className="art-icon"><PeopleCommunity20Regular /></span><span>Ideas into<br /><b>impact</b></span></div>
          <div className="art-center"><div className="art-center-inner">GYC<br /><span>2027</span></div></div>
          <div className="art-card art-bottom"><span className="mini-avatars"><i>A</i><i>Y</i><i>+</i></span><span>Meet your<br /><b>next community</b></span></div>
          <div className="art-location"><Location20Regular /> Berlin, Germany</div>
        </div>
      </section>

      <section className="quick-facts content-width" id="summit-details">
        <div className="fact"><span className="fact-icon"><CalendarLtr20Regular /></span><div><small>When</small><strong>June 1–4, 2027</strong></div></div>
        <div className="fact"><span className="fact-icon"><Location20Regular /></span><div><small>Where</small><strong>Berlin, Germany</strong></div></div>
        <div className="fact"><span className="fact-icon"><CheckmarkCircle20Regular /></span><div><small>Scholarships</small><strong>300 seats</strong></div></div>
        <div className="fact"><span className="fact-icon"><PeopleCommunity20Regular /></span><div><small>Who it's for</small><strong>Ages 18–45</strong></div></div>
      </section>

      <section className="section-block content-width">
        <div className="section-heading">
          <div><p className="eyebrow">Your next chapter</p><h2>More than a convention.</h2></div>
          <p>Join practical learning, international dialogue and community action built around youth leadership and the 2030 Agenda.</p>
        </div>
        <div className="benefit-grid">
          <Card className="benefit-card"><span className="benefit-number">01</span><h3>Build leadership skills</h3><p>Take part in practical training and interactive workshops led by experienced trainers.</p></Card>
          <Card className="benefit-card"><span className="benefit-number">02</span><h3>Deliver a Youth Statement</h3><p>Selected delegates present community ideas and priorities to an international audience.</p></Card>
          <Card className="benefit-card"><span className="benefit-number">03</span><h3>Graduate and connect</h3><p>Build a global network and receive a certificate of participation at the closing ceremony.</p></Card>
        </div>
      </section>

      <section className="summit-section content-width">
        <div className="section-heading"><div><p className="eyebrow">Choose how to participate</p><h2>Scholarships and direct plans.</h2></div></div>
        <StatusView result={result} onRetry={() => void load()}>{(data) => (
          <div className="summit-grid">
            {[data, data.forum].map((summit, index) => {
              const isMain = index === 0;
              return (
                <Card className={`summit-card ${isMain ? 'summit-primary' : ''}`} key={summit.name}>
                  <CardHeader header={<div><Badge appearance="tint" color={isMain ? 'brand' : 'informative'}>{summit.status}</Badge><h3>{summit.name}</h3></div>} />
                  <div className="summit-card-details"><span><Location20Regular /> {summit.location}</span><span><CalendarLtr20Regular /> {summit.year}</span></div>
                  {isMain && <p>{data.description}</p>}
                  {!isMain && <p>Airfare is included only under the fully funded category. The partially funded and forum access categories offer different levels of support.</p>}
                  <CardFooter><Button as="a" href="/register" onClick={go('/register')} appearance={isMain ? 'primary' : 'secondary'} icon={<ArrowRight20Regular />} iconPosition="after">Register your interest</Button></CardFooter>
                </Card>
              );
            })}
          </div>
        )}</StatusView>
      </section>

      <section className="steps-band">
        <div className="content-width steps-content">
          <div className="steps-title"><p className="eyebrow">Simple to get started</p><h2>Your seat is<br />three steps away.</h2><Button as="a" href="/register" onClick={go('/register')} appearance="primary" icon={<ArrowRight20Regular />} iconPosition="after">Create account</Button></div>
          <div className="step-list">
            <div className="step-item"><span>01</span><div><h3>Tell us about you</h3><p>Share a few details and what brings you here.</p></div></div>
            <Divider />
            <div className="step-item"><span>02</span><div><h3>Select a participation plan</h3><p>Choose a scholarship category or compare direct participation options.</p></div></div>
            <Divider />
            <div className="step-item"><span>03</span><div><h3>Prepare for Berlin</h3><p>After selection or direct confirmation, receive visa guidance and convention updates.</p></div></div>
          </div>
        </div>
      </section>
    </div>
  );
}
