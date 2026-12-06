<script setup>
import ResponsiveImage from '../components/ResponsiveImage.vue'
import { instructors } from '../data/club.js'
import PageIntro from '../components/PageIntro.vue'
import JoinSection from '../components/JoinSection.vue'
</script>

<template>
  <main id="main-content" tabindex="-1">
    <PageIntro eyebrow="Our journey so far" title="Traditional aikido. A welcoming Leicester club." text="Leicester Aikikai began in May 2013 with a simple aim: to welcome people to learn and train together in a friendly environment." />
    <section class="section-space"><div class="container split-layout"><div><h2>A shared practice since 2013</h2><p>We teach traditional Aikikai aikido. Our club brings beginners and experienced practitioners together, with space to learn, ask questions and develop through regular practice.</p><p>Over the years we have welcomed visiting instructors from UK Aikikai, British Aikikai, British Birankai and the British Aikido Federation.</p><p>Explore <router-link to="/events">our courses and guest instructor visits</router-link> and <router-link to="/blog">dojo notes on the blog</router-link>.</p></div><figure><ResponsiveImage src="/img/community-1280.webp" class="feature-image" alt="Leicester Aikikai and visiting students together at the March 2024 joint course" /><figcaption>Our community at a joint course in March 2024.</figcaption></figure></div></section>
    <section id="instructors" class="section-space warm-section" aria-labelledby="instructors-heading">
      <div class="container">
        <h2 id="instructors-heading">Our instructors</h2>
        <ul class="list-unstyled mb-0">
          <li v-for="instructor in instructors" :key="instructor.name" class="split-layout py-4 border-top">
            <div>
              <p class="eyebrow">{{ instructor.role }}</p>
              <h3>{{ instructor.name }}</h3>
              <p v-if="instructor.qualification" class="qualification">{{ instructor.qualification }}</p>
              <p v-for="paragraph in instructor.bio" :key="paragraph">{{ paragraph }}</p>
              <router-link v-if="instructor.profile" :to="instructor.profile" class="text-link">
                Read {{ instructor.name }}’s full profile <span aria-hidden="true">↗</span>
              </router-link>
            </div>
            <ResponsiveImage v-if="instructor.image" :src="instructor.image" class="feature-image" :alt="instructor.name" />
          </li>
        </ul>
      </div>
    </section>
    <section class="section-space"><div class="container split-layout"><h2>Part of the Aikikai community</h2><div><p>Leicester Aikikai is a full member of <a href="https://ukaikikai.org.uk/">United Kingdom Aikikai (UKA)</a>, which is part of the <a href="https://jointaikikaicouncil.co.uk/">Joint Aikikai Council (JAC)</a>.</p><p>UKA is recognised by the Aikikai Foundation in Japan. The club’s kyu grades are recognised nationally and dan grades internationally.</p><p>Our <router-link to="/resources">student resources</router-link> preserve the club’s published body-art and weapons syllabus, with the original grading pages available for reference.</p></div></div></section>
    <JoinSection />
  </main>
</template>
